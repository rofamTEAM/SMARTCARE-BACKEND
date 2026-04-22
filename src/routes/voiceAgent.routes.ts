import { Router } from 'express';
import { VoiceAgentController } from '../controllers/voiceAgent.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { rateLimit } from '../middleware/rateLimit.middleware';

const router = Router();

// Rate limiting for voice agent endpoints
const voiceAgentRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30, // 30 requests per minute
  keyGenerator: (req) => req.user?.id || req.ip || 'unknown',
  message: 'Too many voice agent requests. Please try again later.'
});

// All voice agent endpoints require authentication
router.use(authenticate);
router.use(voiceAgentRateLimit);

/**
 * Token endpoint - generates short-lived Deepgram tokens
 */
router.get('/token', VoiceAgentController.generateDeepgramToken);

/**
 * Tool endpoints - called by Deepgram voice agent
 */

// Lookup patient by name or ID
router.post('/tools/lookup-patient', VoiceAgentController.lookupPatient);

// Check patient appointments
router.post('/tools/check-appointment', VoiceAgentController.checkAppointment);

// Check bed availability
router.post('/tools/check-bed-availability', VoiceAgentController.checkBedAvailability);

// Check medicine stock
router.post('/tools/check-medicine-stock', VoiceAgentController.checkMedicineStock);

// Check lab results
router.post('/tools/check-lab-result', VoiceAgentController.checkLabResult);

// Check blood inventory
router.post('/tools/check-blood-inventory', VoiceAgentController.checkBloodInventory);

// Get billing information
router.post('/tools/get-billing-info', VoiceAgentController.getBillingInfo);

// Record triage assessment
router.post('/tools/triage-assessment', VoiceAgentController.triageAssessment);

// Escalate call
router.post('/tools/escalate-call', VoiceAgentController.escalateCall);

/**
 * Monitoring endpoints
 */

// Get voice agent metrics
router.get('/metrics', requireRole(['admin', 'super_admin']), VoiceAgentController.getMetrics);

export default router;
