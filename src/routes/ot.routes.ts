import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ot from '../controllers/operation-theatre.controller';

const router = Router();
router.use(authenticate);

// Stats endpoint
router.get('/stats', ot.getOperationTheatreStats);

// OT Patients
router.get('/patients', ot.getAllOT);
router.post('/patients', ot.createOT);
router.get('/patients/:id', ot.getOTById);
router.put('/patients/:id', ot.updateOT);
router.delete('/patients/:id', ot.deleteOT);

// Consultant Instructions
router.get('/patients/:patientId/consultants', ot.getOTConsultants);
router.post('/patients/:patientId/consultants', ot.addOTConsultant);
router.put('/patients/:patientId/consultants/:id', ot.updateOTConsultant);
router.delete('/patients/:patientId/consultants/:id', ot.deleteOTConsultant);

export default router;
