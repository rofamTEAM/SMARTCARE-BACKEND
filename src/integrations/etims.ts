/**
 * KRA eTIMS Integration
 * Submits invoices/receipts to Kenya Revenue Authority's
 * Electronic Tax Invoice Management System
 */
import axios from 'axios';

const ETIMS_BASE_URL = process.env.ETIMS_ENV === 'production'
  ? 'https://etims-api.kra.go.ke/etims-api'
  : 'https://etims-sbx.kra.go.ke/etims-api';

const ETIMS_PIN = process.env.ETIMS_PIN!;
const ETIMS_SERIAL = process.env.ETIMS_DEVICE_SERIAL!;

export interface EtimsInvoiceItem {
  itemSeq: number;
  itemCd: string;
  itemClsCd: string;
  itemNm: string;
  qty: number;
  unitPrice: number;
  taxTyCd: string;  // e.g. 'B' for 16% VAT
  totAmt: number;
  taxAmt: number;
}

export interface EtimsInvoice {
  invcNo: string;       // Invoice number
  trdInvcNo: string;    // Trader invoice number
  custNm?: string;      // Customer name
  custTin?: string;     // Customer PIN (optional)
  salesTyCd: string;    // 'N' = Normal, 'C' = Copy
  rcptTyCd: string;     // 'S' = Sale, 'R' = Refund
  pmtTyCd: string;      // '01' = Cash, '02' = Credit, '03' = M-PESA
  salesSttsCd: string;  // '02' = Approved
  cfmDt: string;        // Confirmation date YYYYMMDDHHMMSS
  salesDt: string;      // Sale date YYYYMMDD
  totItemCnt: number;
  taxblAmtA: number;    // Taxable amount (exempt)
  taxblAmtB: number;    // Taxable amount (16% VAT)
  taxRtA: number;
  taxRtB: number;
  taxAmtA: number;
  taxAmtB: number;
  totTaxblAmt: number;
  totTaxAmt: number;
  totAmt: number;
  itemList: EtimsInvoiceItem[];
}

/** Initialize/ping the eTIMS device */
export async function initializeDevice() {
  const { data } = await axios.post(`${ETIMS_BASE_URL}/selectInitOsdcInfo`, {
    tin: ETIMS_PIN,
    bhfId: '00',
    dvcSrlNo: ETIMS_SERIAL
  });
  return data;
}

/** Submit an invoice to KRA eTIMS */
export async function submitInvoice(invoice: EtimsInvoice) {
  const { data } = await axios.post(`${ETIMS_BASE_URL}/saveTrnsSalesStokeTypeList`, {
    tin: ETIMS_PIN,
    bhfId: '00',
    ...invoice
  });
  return data;
}

/** Get eTIMS code list (item classifications, tax types, etc.) */
export async function getCodeList(lastReqDt = '20240101000000') {
  const { data } = await axios.post(`${ETIMS_BASE_URL}/selectCodeList`, {
    tin: ETIMS_PIN,
    bhfId: '00',
    lastReqDt
  });
  return data;
}

/** Helper: build eTIMS invoice from a hospital bill */
export function buildInvoiceFromBill(bill: {
  billNo: string;
  patientName?: string;
  patientPin?: string;
  totalAmount: number;
  taxAmount: number;
  items: Array<{ name: string; qty: number; unitPrice: number; taxAmt: number }>;
  paymentMode: string;
}): EtimsInvoice {
  const now = new Date();
  const cfmDt = now.toISOString().replace(/[^0-9]/g, '').slice(0, 14);
  const salesDt = now.toISOString().slice(0, 10).replace(/-/g, '');

  const pmtMap: Record<string, string> = { cash: '01', credit: '02', mpesa: '03', card: '04' };

  return {
    invcNo: bill.billNo,
    trdInvcNo: bill.billNo,
    custNm: bill.patientName,
    custTin: bill.patientPin,
    salesTyCd: 'N',
    rcptTyCd: 'S',
    pmtTyCd: pmtMap[bill.paymentMode?.toLowerCase()] || '01',
    salesSttsCd: '02',
    cfmDt,
    salesDt,
    totItemCnt: bill.items.length,
    taxblAmtA: 0,
    taxblAmtB: bill.totalAmount - bill.taxAmount,
    taxRtA: 0,
    taxRtB: 16,
    taxAmtA: 0,
    taxAmtB: bill.taxAmount,
    totTaxblAmt: bill.totalAmount - bill.taxAmount,
    totTaxAmt: bill.taxAmount,
    totAmt: bill.totalAmount,
    itemList: bill.items.map((item, i) => ({
      itemSeq: i + 1,
      itemCd: `MED${String(i + 1).padStart(4, '0')}`,
      itemClsCd: '3020230000', // Medical services HS code
      itemNm: item.name,
      qty: item.qty,
      unitPrice: item.unitPrice,
      taxTyCd: 'B',
      totAmt: item.qty * item.unitPrice,
      taxAmt: item.taxAmt
    }))
  };
}
