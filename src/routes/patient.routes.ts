import { Router } from 'express';
import * as patientController from '../controllers/patient.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// GET /api/v1/patients - Get all patients
router.get('/', patientController.getAllPatients);

// GET /api/v1/patients/search - Search patients
router.get('/search', async (req, res) => {
  const q = req.query.q as string;
  res.json({ success: true, data: [] });
});

// GET /api/v1/patients/:id - Get patient by ID
router.get('/:id', patientController.getPatientById);

// GET /api/v1/patients/:id/appointments - Get patient appointments
router.get('/:id/appointments', async (req, res) => res.json({ success: true, data: [] }));

// GET /api/v1/patients/:id/visits - Get patient visits
router.get('/:id/visits', async (req, res) => res.json({ success: true, data: [] }));

// GET /api/v1/patients/:id/medical-history - Get patient medical history
router.get('/:id/medical-history', async (req, res) => res.json({ success: true, data: {} }));

// POST /api/v1/patients - Create patient
router.post('/', patientController.createPatient);

// PUT /api/v1/patients/:id - Update patient
router.put('/:id', patientController.updatePatient);

// DELETE /api/v1/patients/:id - Delete patient
router.delete('/:id', patientController.deletePatient);

// POST /api/v1/patients/import - Import patients
router.post('/import', async (req, res) => res.json({ success: true, data: { imported: 0 } }));

// PUT /api/v1/patients/:id/disable - Disable patient
router.put('/:id/disable', async (req, res) => res.json({ success: true }));

// PUT /api/v1/patients/:id/enable - Enable patient
router.put('/:id/enable', async (req, res) => res.json({ success: true }));

// GET /api/v1/patients/disabled/list - Get disabled patients
router.get('/disabled/list', async (req, res) => res.json({ success: true, data: [] }));

// GET /api/v1/patients/:id/profile - Get patient profile
router.get('/:id/profile', async (req, res) => res.json({ success: true, data: {} }));

// GET /api/v1/patients/:id/history - Get patient history
router.get('/:id/history', async (req, res) => res.json({ success: true, data: {} }));

export default router;