import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as sms from '../controllers/sms.controller';

const router = Router();
router.use(authenticate);

router.post('/send', sms.sendCustomSms);
router.post('/bulk', sms.sendBulkSms);
router.post('/appointment-reminder', sms.sendAppointmentReminder);
router.post('/lab-result', sms.sendLabResultNotification);
router.post('/bill-ready', sms.sendBillNotification);

export default router;
