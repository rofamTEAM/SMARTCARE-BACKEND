import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as hl7 from '../controllers/hl7.controller';

const router = Router();
router.use(authenticate);

// ADT — Admission/Discharge/Transfer
router.post('/adt/admit', hl7.generateAdmitMessage);
router.post('/adt/discharge', hl7.generateDischargeMessage);
router.post('/adt/update', hl7.generateUpdateMessage);

// ORM — Orders (lab/radiology)
router.post('/orm/order', hl7.generateOrderMessage);

// ORU — Results
router.post('/oru/result', hl7.generateResultMessage);

// SIU — Scheduling
router.post('/siu/appointment', hl7.generateAppointmentMessage);

// Parser
router.post('/parse', hl7.parseMessage);

export default router;
