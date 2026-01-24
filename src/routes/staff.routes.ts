import { Router } from 'express';
import * as staffController from '../controllers/staff.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// GET /api/v1/staff - Get all staff
router.get('/', staffController.getAllStaff);

// GET /api/v1/staff/:id - Get staff by ID
router.get('/:id', staffController.getStaffById);

// POST /api/v1/staff - Create staff
router.post('/', staffController.createStaff);

// PUT /api/v1/staff/:id - Update staff
router.put('/:id', staffController.updateStaff);

// DELETE /api/v1/staff/:id - Delete staff
router.delete('/:id', staffController.deleteStaff);

export default router;

export default router;