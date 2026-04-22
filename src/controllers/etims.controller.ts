import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { submitInvoice, getCodeList, initializeDevice, buildInvoiceFromBill } from '../integrations/etims';

const prisma = new PrismaClient();

/** GET /api/v1/etims/initialize — initialize eTIMS device */
export const initialize = async (req: Request, res: Response) => {
  try {
    const result = await initializeDevice();
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'eTIMS initialization failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/etims/codes — get KRA code lists */
export const getCodes = async (req: Request, res: Response) => {
  try {
    const { lastReqDt } = req.query as Record<string, string>;
    const result = await getCodeList(lastReqDt);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch eTIMS codes', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/etims/submit-invoice — submit a raw invoice to KRA */
export const submitRawInvoice = async (req: Request, res: Response) => {
  try {
    const result = await submitInvoice(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'eTIMS invoice submission failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/etims/submit-opd-bill/:billId — submit OPD bill to KRA */
export const submitOpdBill = async (req: Request, res: Response) => {
  try {
    const bill = await (prisma as any).opd_billing.findUnique({ where: { id: parseInt(req.params.billId) } });
    if (!bill) { res.status(404).json({ success: false, message: 'Bill not found' }); return; }

    const patient = await prisma.patients.findUnique({ where: { id: bill.patient_id } });
    const charges = await (prisma as any).opd_patient_charges.findMany({ where: { opd_id: bill.opd_id } });

    const invoice = buildInvoiceFromBill({
      billNo: `OPD-${bill.id}`,
      patientName: patient?.patient_name || undefined,
      totalAmount: Number(bill.total_amount),
      taxAmount: Number(bill.tax),
      paymentMode: 'cash',
      items: charges.map(c => ({
        name: `Charge #${c.charge_id}`,
        qty: 1,
        unitPrice: Number(c.apply_charge),
        taxAmt: 0
      }))
    });

    const result = await submitInvoice(invoice);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit OPD bill to eTIMS', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/etims/submit-ipd-bill/:billId — submit IPD bill to KRA */
export const submitIpdBill = async (req: Request, res: Response) => {
  try {
    const bill = await (prisma as any).ipd_billing.findUnique({ where: { id: parseInt(req.params.billId) } });
    if (!bill) { res.status(404).json({ success: false, message: 'Bill not found' }); return; }

    const patient = await prisma.patients.findUnique({ where: { id: bill.patient_id } });
    const charges = await (prisma as any).ipd_patient_charges.findMany({ where: { ipd_id: bill.ipd_id } });

    const invoice = buildInvoiceFromBill({
      billNo: `IPD-${bill.id}`,
      patientName: patient?.patient_name || undefined,
      totalAmount: Number(bill.total_amount),
      taxAmount: Number(bill.tax),
      paymentMode: 'cash',
      items: charges.map(c => ({
        name: `Charge #${c.charge_id}`,
        qty: 1,
        unitPrice: Number(c.apply_charge),
        taxAmt: 0
      }))
    });

    const result = await submitInvoice(invoice);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit IPD bill to eTIMS', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
