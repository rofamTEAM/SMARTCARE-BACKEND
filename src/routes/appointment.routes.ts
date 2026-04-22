import { Router } from 'express';
import * as appointmentController from '../controllers/appointment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// GET /api/v1/appointments - Get all appointments
router.get('/', appointmentController.getAllAppointments);

// GET /api/v1/appointments/available-slots - Get available time slots
router.get('/available-slots', async (req, res) => {
  const { doctorId, date } = req.query;
  res.json({ success: true, data: ['09:00', '10:00', '11:00', '14:00', '15:00'] });
});

// GET /api/v1/appointments/doctor/:doctorId - Get appointments for a specific doctor
router.get('/doctor/:doctorId', appointmentController.getDoctorAppointments);

// GET /api/v1/appointments/:id - Get appointment by ID
router.get('/:id', appointmentController.getAppointmentById);

// POST /api/v1/appointments - Create appointment
router.post('/', appointmentController.createAppointment);

// PUT /api/v1/appointments/:id - Update appointment
router.put('/:id', appointmentController.updateAppointment);

// PUT /api/v1/appointments/:id/cancel - Cancel appointment
router.put('/:id/cancel', appointmentController.cancelAppointment);

// PUT /api/v1/appointments/:id/approve - Approve appointment
router.put('/:id/approve', appointmentController.approveAppointment);

// PUT /api/v1/appointments/:id/disapprove - Disapprove appointment
router.put('/:id/disapprove', appointmentController.disapproveAppointment);

// POST /api/v1/appointments/:id/move-to-opd - Move appointment to OPD
router.post('/:id/move-to-opd', appointmentController.moveToOpd);

// POST /api/v1/appointments/:id/move-to-ipd - Move appointment to IPD
router.post('/:id/move-to-ipd', appointmentController.moveToIpd);

// DELETE /api/v1/appointments/:id - Delete appointment
router.delete('/:id', appointmentController.deleteAppointment);

export default router;