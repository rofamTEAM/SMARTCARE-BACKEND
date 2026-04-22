import { Request, Response } from 'express';
import { verifyMember, preAuthorize, submitClaim, getClaimStatus, createReferral } from '../integrations/sha-hie';

/** GET /api/v1/sha/verify/:idNumber — verify SHA/NHIF membership */
export const verifyPatientMembership = async (req: Request, res: Response) => {
  try {
    const result = await verifyMember(req.params.idNumber);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'SHA member verification failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sha/preauth — pre-authorize a service */
export const preAuthorizeService = async (req: Request, res: Response) => {
  try {
    const { memberId, serviceCode, serviceName, icdCode, estimatedCost } = req.body;
    if (!memberId || !serviceCode || !icdCode) {
      res.status(400).json({ success: false, message: 'memberId, serviceCode, and icdCode are required' });
      return;
    }
    const result = await preAuthorize({ memberId, serviceCode, serviceName, icdCode, estimatedCost: Number(estimatedCost) });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'SHA pre-authorization failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sha/claims — submit a claim */
export const submitSHAClaim = async (req: Request, res: Response) => {
  try {
    const result = await submitClaim(req.body);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'SHA claim submission failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/sha/claims/:claimId — get claim status */
export const getSHAClaimStatus = async (req: Request, res: Response) => {
  try {
    const result = await getClaimStatus(req.params.claimId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get claim status', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sha/referrals — create inter-facility referral */
export const createPatientReferral = async (req: Request, res: Response) => {
  try {
    const { patientId, fromFacility, toFacility, reason, urgency, notes } = req.body;
    if (!patientId || !toFacility || !reason) {
      res.status(400).json({ success: false, message: 'patientId, toFacility, and reason are required' });
      return;
    }
    const result = await createReferral({ patientId, fromFacility: fromFacility || process.env.SHA_FACILITY_CODE!, toFacility, reason, urgency: urgency || 'routine', notes });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create referral', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
