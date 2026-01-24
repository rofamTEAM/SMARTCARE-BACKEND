import { Router } from 'express';
import * as opdController from '@/controllers/opd.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createOpdSchema, updateOpdSchema, prescriptionSchema } from '@/schemas/opd.schema';

const router = Router();

router.use(authenticate);

// GET /api/v1/opd - Get all OPD records
router.get('/', opdController.getAllOpdRecords);

// GET /api/v1/opd/:id - Get OPD record by ID
router.get('/:id', opdController.getOpdById);

// POST /api/v1/opd - Create OPD record
router.post('/', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(createOpdSchema), opdController.createOpd);

// PUT /api/v1/opd/:id - Update OPD record
router.put('/:id', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(updateOpdSchema), opdController.updateOpd);

// DELETE /api/v1/opd/:id - Delete OPD record
router.delete('/:id', requireRole(['ADMIN']), opdController.deleteOpd);

// GET /api/v1/opd/:id/prescriptions - Get OPD prescriptions
router.get('/:id/prescriptions', opdController.getOpdPrescriptions);

// POST /api/v1/opd/:id/prescriptions - Add prescription
router.post('/:id/prescriptions', requireRole(['DOCTOR']), validateRequest(prescriptionSchema), opdController.addPrescription);

// GET /api/v1/opd/patient/:patientId - Get OPD records by patient
router.get('/patient/:patientId', opdController.getOpdByPatient);

// GET /api/v1/opd/:id/billing - Get OPD billing
router.get('/:id/billing', opdController.getOpdBilling);

// POST /api/v1/opd/:id/billing - Create OPD billing
router.post('/:id/billing', requireRole(['ADMIN', 'ACCOUNTANT']), opdController.createOpdBilling);

export default router;