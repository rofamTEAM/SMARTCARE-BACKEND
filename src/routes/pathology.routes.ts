import { Router } from 'express';
import * as pathologyController from '@/controllers/pathology.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createTestSchema, updateTestSchema, reportSchema } from '@/schemas/pathology.schema';

const router = Router();

router.use(authenticate);

// Stats endpoint
router.get('/stats', pathologyController.getPathologyStats);

// Base route
router.get('/', pathologyController.getAllTests);

// Tests Management
// GET /api/v1/pathology/tests - Get all tests
router.get('/tests', pathologyController.getAllTests);

// GET /api/v1/pathology/tests/:id - Get test by ID
router.get('/tests/:id', pathologyController.getTestById);

// POST /api/v1/pathology/tests - Create test
router.post('/tests', requireRole(['ADMIN', 'PATHOLOGIST']), validateRequest(createTestSchema), pathologyController.createTest);

// PUT /api/v1/pathology/tests/:id - Update test
router.put('/tests/:id', requireRole(['ADMIN', 'PATHOLOGIST']), validateRequest(updateTestSchema), pathologyController.updateTest);

// DELETE /api/v1/pathology/tests/:id - Delete test
router.delete('/tests/:id', requireRole(['ADMIN']), pathologyController.deleteTest);

// Categories
// GET /api/v1/pathology/categories - Get categories
router.get('/categories', pathologyController.getCategories);

// POST /api/v1/pathology/categories - Create category
router.post('/categories', requireRole(['ADMIN', 'PATHOLOGIST']), pathologyController.createCategory);

// Reports
// GET /api/v1/pathology/reports - Get all reports
router.get('/reports', pathologyController.getAllReports);

// GET /api/v1/pathology/reports/:id - Get report by ID
router.get('/reports/:id', pathologyController.getReportById);

// POST /api/v1/pathology/reports - Create report
router.post('/reports', requireRole(['PATHOLOGIST', 'LAB_TECHNICIAN']), validateRequest(reportSchema), pathologyController.createReport);

// PUT /api/v1/pathology/reports/:id - Update report
router.put('/reports/:id', requireRole(['PATHOLOGIST', 'LAB_TECHNICIAN']), pathologyController.updateReport);

// GET /api/v1/pathology/patient/:patientId - Get patient reports
router.get('/patient/:patientId', pathologyController.getPatientReports);

export default router;