import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as bloodBankController from '../controllers/blood-bank.controller';

const router = Router();

router.use(authenticate);

router.get('/status', bloodBankController.getBloodBankStatus);
router.get('/donors', bloodBankController.getDonors);
router.post('/donors', bloodBankController.createDonor);
router.get('/issues', bloodBankController.getBloodIssues);
router.post('/issues', bloodBankController.issueBlood);

export default router;