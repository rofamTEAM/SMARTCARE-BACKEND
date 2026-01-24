import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as billingController from '../controllers/billing.controller';

const router = Router();

router.use(authenticate);

router.get('/', billingController.getAllBills);
router.get('/opd', billingController.getOpdBills);
router.get('/ipd', billingController.getIpdBills);
router.get('/pharmacy', billingController.getPharmacyBills);
router.post('/payments', billingController.recordPayment);

export default router;