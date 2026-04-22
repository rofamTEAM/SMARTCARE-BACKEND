import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as slade from '../controllers/slade360.controller';

const router = Router();
router.use(authenticate);

router.get('/schemes', slade.getInsuranceSchemes);
router.post('/eligibility', slade.checkMemberEligibility);
router.get('/members/:memberNumber/benefits', slade.getMemberBenefitLimits);
router.post('/preauth', slade.requestAuthorization);
router.get('/preauth/:preAuthId', slade.getAuthorizationStatus);
router.get('/claims', slade.getAllClaims);
router.post('/claims', slade.submitInsuranceClaim);
router.post('/claims/from-ipd-bill/:billId', slade.submitClaimFromIpdBill);
router.get('/claims/:claimId', slade.getInsuranceClaimStatus);

export default router;
