import { Router } from 'express';
import * as ipdController from '@/controllers/ipd.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createIpdSchema, updateIpdSchema } from '@/schemas/ipd.schema';

const router = Router();

router.use(authenticate);

// GET /api/v1/ipd - Get all IPD records
router.get('/', ipdController.getAllIpdRecords);

// GET /api/v1/ipd/:id - Get IPD record by ID
router.get('/:id', ipdController.getIpdById);

// POST /api/v1/ipd - Create IPD record
router.post('/', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(createIpdSchema), ipdController.createIpd);

// PUT /api/v1/ipd/:id - Update IPD record
router.put('/:id', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(updateIpdSchema), ipdController.updateIpd);

// DELETE /api/v1/ipd/:id - Delete IPD record
router.delete('/:id', requireRole(['ADMIN']), ipdController.deleteIpd);

// PUT /api/v1/ipd/:id/discharge - Discharge patient
router.put('/:id/discharge', requireRole(['DOCTOR', 'ADMIN']), ipdController.dischargePatient);

// GET /api/v1/ipd/patient/:patientId - Get IPD records by patient
router.get('/patient/:patientId', ipdController.getIpdByPatient);

// GET /api/v1/ipd/:id/billing - Get IPD billing
router.get('/:id/billing', ipdController.getIpdBilling);

// POST /api/v1/ipd/:id/billing - Create IPD billing
router.post('/:id/billing', requireRole(['ADMIN', 'ACCOUNTANT']), ipdController.createIpdBilling);

// GET /api/v1/ipd/:id/prescriptions - Get IPD prescriptions
router.get('/:id/prescriptions', ipdController.getIpdPrescriptions);

// POST /api/v1/ipd/:id/prescriptions - Add prescription
router.post('/:id/prescriptions', requireRole(['DOCTOR']), ipdController.addIpdPrescription);

export default router;