import { Router } from 'express';
import {
  initializePatientFlow,
  getPatientFlow,
  getPatientFlowByPatientId,
  transitionPatient,
  updatePatientStatus,
  recordVitals,
  issueOrder,
  getPatientOrders,
  updateOrderResult,
  getDepartmentQueue,
  createDischargeSummary,
  getDischargeSummary,
  getPatientFlowHistory
} from '../controllers/patientFlow.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Specific routes MUST come before wildcard /:id
router.post('/initialize', authenticate, initializePatientFlow);
router.post('/transition', authenticate, transitionPatient);
router.patch('/status', authenticate, updatePatientStatus);

// Vitals
router.post('/vitals/record', authenticate, recordVitals);

// Orders
router.post('/orders/issue', authenticate, issueOrder);
router.patch('/orders/result', authenticate, updateOrderResult);
router.get('/orders/:patientFlowId', authenticate, getPatientOrders);

// Queue
router.get('/queue/:department', authenticate, getDepartmentQueue);

// Discharge
router.post('/discharge/summary', authenticate, createDischargeSummary);
router.get('/discharge/:patientFlowId', authenticate, getDischargeSummary);

// History
router.get('/history/:patientId', authenticate, getPatientFlowHistory);

// Patient lookup
router.get('/patient/:patientId', authenticate, getPatientFlowByPatientId);

// Wildcard LAST — must be after all specific routes
router.get('/:id', authenticate, getPatientFlow);

export default router;
