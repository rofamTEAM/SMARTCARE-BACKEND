import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import * as etims from '../controllers/etims.controller';

const router = Router();
router.use(authenticate);

router.get('/initialize', requireRole(['ADMIN']), etims.initialize);
router.get('/codes', etims.getCodes);
router.post('/submit-invoice', requireRole(['ADMIN', 'ACCOUNTANT']), etims.submitRawInvoice);
router.post('/submit-opd-bill/:billId', requireRole(['ADMIN', 'ACCOUNTANT']), etims.submitOpdBill);
router.post('/submit-ipd-bill/:billId', requireRole(['ADMIN', 'ACCOUNTANT']), etims.submitIpdBill);

export default router;
