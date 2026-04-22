import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as sha from '../controllers/sha-hie.controller';

const router = Router();
router.use(authenticate);

router.get('/verify/:idNumber', sha.verifyPatientMembership);
router.post('/preauth', sha.preAuthorizeService);
router.post('/claims', sha.submitSHAClaim);
router.get('/claims/:claimId', sha.getSHAClaimStatus);
router.post('/referrals', sha.createPatientReferral);

export default router;
