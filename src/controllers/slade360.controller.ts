import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  checkEligibility, requestPreAuth, getPreAuthStatus,
  submitClaim, getClaimStatus, listClaims,
  getSchemes, getMemberBenefits
} from '../integrations/slade360';

const prisma = new PrismaClient();

/** GET /api/v1/slade/schemes — list available insurance schemes */
export const getInsuranceSchemes = async (req: Request, res: Response) => {
  try {
    const data = await getSchemes();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch schemes', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/slade/eligibility — check member eligibility */
export const checkMemberEligibility = async (req: Request, res: Response) => {
  try {
    const { memberNumber, schemeCode, serviceDate } = req.body;
    if (!memberNumber) { res.status(400).json({ success: false, message: 'memberNumber is required' }); return; }
    const data = await checkEligibility({ memberNumber, schemeCode, serviceDate });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Eligibility check failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/slade/members/:memberNumber/benefits — get member benefit limits */
export const getMemberBenefitLimits = async (req: Request, res: Response) => {
  try {
    const { schemeCode } = req.query as Record<string, string>;
    if (!schemeCode) { res.status(400).json({ success: false, message: 'schemeCode query param is required' }); return; }
    const data = await getMemberBenefits(req.params.memberNumber, schemeCode);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch benefits', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/slade/preauth — request pre-authorization */
export const requestAuthorization = async (req: Request, res: Response) => {
  try {
    const { memberNumber, schemeCode, diagnosisCodes, procedureCodes, estimatedCost, admissionType, admissionDate, notes } = req.body;
    if (!memberNumber || !schemeCode || !diagnosisCodes?.length) {
      res.status(400).json({ success: false, message: 'memberNumber, schemeCode, and diagnosisCodes are required' });
      return;
    }
    const data = await requestPreAuth({ memberNumber, schemeCode, diagnosisCodes, procedureCodes: procedureCodes || [], estimatedCost: Number(estimatedCost), admissionType, admissionDate, notes });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Pre-authorization request failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/slade/preauth/:preAuthId — get pre-auth status */
export const getAuthorizationStatus = async (req: Request, res: Response) => {
  try {
    const data = await getPreAuthStatus(req.params.preAuthId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get pre-auth status', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/slade/claims — submit a claim */
export const submitInsuranceClaim = async (req: Request, res: Response) => {
  try {
    const { memberNumber, schemeCode, preAuthId, visitDate, dischargeDate, diagnosisCodes, items, totalAmount, invoiceNumber } = req.body;
    if (!memberNumber || !schemeCode || !visitDate || !items?.length) {
      res.status(400).json({ success: false, message: 'memberNumber, schemeCode, visitDate, and items are required' });
      return;
    }
    const data = await submitClaim({ memberNumber, schemeCode, preAuthId, visitDate, dischargeDate, diagnosisCodes: diagnosisCodes || [], items, totalAmount: Number(totalAmount), invoiceNumber });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Claim submission failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/slade/claims/from-ipd-bill/:billId — auto-build claim from IPD bill */
export const submitClaimFromIpdBill = async (req: Request, res: Response) => {
  try {
    const bill = await prisma.ipd_billing.findUnique({ where: { id: parseInt(req.params.billId) } });
    if (!bill) { res.status(404).json({ success: false, message: 'Bill not found' }); return; }

    const { memberNumber, schemeCode } = req.body;
    if (!memberNumber || !schemeCode) {
      res.status(400).json({ success: false, message: 'memberNumber and schemeCode are required' });
      return;
    }

    const ipd = await prisma.ipd_details.findUnique({ where: { id: bill.ipd_id } });
    const charges = await prisma.patient_charges.findMany({ where: { ipd_id: bill.ipd_id } });

    const data = await submitClaim({
      memberNumber,
      schemeCode,
      visitDate: ipd?.date ? new Date(ipd.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      dischargeDate: ipd?.discharged_date ? new Date(ipd.discharged_date).toISOString().slice(0, 10) : undefined,
      diagnosisCodes: req.body.diagnosisCodes || [],
      items: charges.map((c: any) => ({
        serviceCode: `CHG-${c.charge_id}`,
        serviceName: `Charge #${c.charge_id}`,
        quantity: 1,
        unitCost: Number(c.apply_charge),
        totalCost: Number(c.apply_charge)
      })),
      totalAmount: Number(bill.total_amount),
      invoiceNumber: `IPD-${bill.id}`
    });

    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit claim from IPD bill', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/slade/claims — list all claims */
export const getAllClaims = async (req: Request, res: Response) => {
  try {
    const { status, from, to } = req.query as Record<string, string>;
    const data = await listClaims({ status, from, to });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch claims', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/slade/claims/:claimId — get claim status */
export const getInsuranceClaimStatus = async (req: Request, res: Response) => {
  try {
    const data = await getClaimStatus(req.params.claimId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get claim status', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
