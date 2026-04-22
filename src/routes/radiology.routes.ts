import { Router } from 'express';
import * as radiologyController from '@/controllers/radiology.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createRadiologyTestSchema, radiologyReportSchema } from '@/schemas/radiology.schema';

const router = Router();

router.use(authenticate);

// Stats endpoint
router.get('/stats', radiologyController.getRadiologyStats);

// Base route
router.get('/', radiologyController.getAllTests);

// Tests Management
// GET /api/v1/radiology/tests - Get all radiology tests
router.get('/tests', radiologyController.getAllTests);

// GET /api/v1/radiology/tests/:id - Get test by ID
router.get('/tests/:id', radiologyController.getTestById);

// POST /api/v1/radiology/tests - Create test
router.post('/tests', requireRole(['ADMIN', 'RADIOLOGIST']), validateRequest(createRadiologyTestSchema), radiologyController.createTest);

// PUT /api/v1/radiology/tests/:id - Update test
router.put('/tests/:id', requireRole(['ADMIN', 'RADIOLOGIST']), radiologyController.updateTest);

// DELETE /api/v1/radiology/tests/:id - Delete test
router.delete('/tests/:id', requireRole(['ADMIN']), radiologyController.deleteTest);

// Categories
// GET /api/v1/radiology/categories - Get categories
router.get('/categories', radiologyController.getCategories);

// POST /api/v1/radiology/categories - Create category
router.post('/categories', requireRole(['ADMIN', 'RADIOLOGIST']), radiologyController.createCategory);

// Reports
// GET /api/v1/radiology/reports - Get all reports
router.get('/reports', radiologyController.getAllReports);

// GET /api/v1/radiology/reports/:id - Get report by ID
router.get('/reports/:id', radiologyController.getReportById);

// POST /api/v1/radiology/reports - Create report
router.post('/reports', requireRole(['RADIOLOGIST']), validateRequest(radiologyReportSchema), radiologyController.createReport);

// PUT /api/v1/radiology/reports/:id - Update report
router.put('/reports/:id', requireRole(['RADIOLOGIST']), radiologyController.updateReport);

// GET /api/v1/radiology/patient/:patientId - Get patient reports
router.get('/patient/:patientId', radiologyController.getPatientReports);

export default router;