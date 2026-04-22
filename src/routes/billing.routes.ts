import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import * as billingController from '../controllers/billing.controller';

const router = Router();

router.use(authenticate);

router.get('/stats', billingController.getBillingStats);
router.get('/', billingController.getAllBills);
router.get('/opd', billingController.getOpdBills);
router.get('/ipd', billingController.getIpdBills);
router.get('/pharmacy', billingController.getPharmacyBills);
router.post('/opd', requireRole(['ADMIN', 'BILLING']), billingController.createOpdBill);
router.post('/ipd', requireRole(['ADMIN', 'BILLING']), billingController.createIpdBill);
router.post('/payments', billingController.recordPayment);

export default router;