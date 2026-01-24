import { Router } from 'express';
import * as patientController from '../controllers/patient.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// GET /api/v1/patients - Get all patients
router.get('/', patientController.getAllPatients);

// GET /api/v1/patients/:id - Get patient by ID
router.get('/:id', patientController.getPatientById);

// POST /api/v1/patients - Create patient
router.post('/', patientController.createPatient);

// PUT /api/v1/patients/:id - Update patient
router.put('/:id', patientController.updatePatient);

// DELETE /api/v1/patients/:id - Delete patient
router.delete('/:id', patientController.deletePatient);

export default router;

export default router;