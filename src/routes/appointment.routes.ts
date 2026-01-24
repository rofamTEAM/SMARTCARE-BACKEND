import { Router } from 'express';
import * as appointmentController from '../controllers/appointment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// GET /api/v1/appointments - Get all appointments
router.get('/', appointmentController.getAllAppointments);

// GET /api/v1/appointments/:id - Get appointment by ID
router.get('/:id', appointmentController.getAppointmentById);

// POST /api/v1/appointments - Create appointment
router.post('/', appointmentController.createAppointment);

// PUT /api/v1/appointments/:id - Update appointment
router.put('/:id', appointmentController.updateAppointment);

// PUT /api/v1/appointments/:id/cancel - Cancel appointment
router.put('/:id/cancel', appointmentController.cancelAppointment);

export default router;

export default router;