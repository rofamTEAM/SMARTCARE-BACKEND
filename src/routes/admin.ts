import { Router } from 'express';
import adminController from '../controllers/adminController';
import auth from '../middleware/auth';
import adminAuth from '../middleware/adminAuth';

const router = Router();

// Apply authentication to all admin routes
router.use(auth);
router.use(adminAuth);

// Dashboard
router.get('/dashboard/stats', adminController.getDashboardStats);

// Staff Management
router.post('/staff', adminController.createStaff);
router.get('/staff', adminController.getStaff);
router.put('/staff/:id', adminController.updateStaff);
router.delete('/staff/:id', adminController.deleteStaff);

// Patient Management
router.post('/patients', adminController.createPatient);
router.get('/patients', adminController.getPatients);
router.put('/patients/:id', adminController.updatePatient);
router.delete('/patients/:id', adminController.deletePatient);

// Appointment Management
router.post('/appointments', adminController.createAppointment);
router.get('/appointments', adminController.getAppointments);
router.put('/appointments/:id', adminController.updateAppointment);

// Department Management
router.post('/departments', adminController.createDepartment);
router.get('/departments', adminController.getDepartments);
router.put('/departments/:id', adminController.updateDepartment);

// Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

export default router;