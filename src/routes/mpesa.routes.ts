import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as mpesa from '../controllers/mpesa.controller';

const router = Router();

// Callback from Safaricom — no auth (public endpoint)
router.post('/callback', mpesa.mpesaCallback);

// Protected endpoints
router.use(authenticate);
router.post('/stk-push', mpesa.stkPush);
router.get('/status/:checkoutRequestId', mpesa.stkStatus);

export default router;
