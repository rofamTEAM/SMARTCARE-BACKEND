import { Router } from 'express';
import * as userController from '@/controllers/user.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createUserSchema, updateUserSchema } from '@/schemas/user.schema';

const router = Router();

router.use(authenticate);

// GET /api/v1/users - Get all users
router.get('/', requireRole(['ADMIN', 'SUPER_ADMIN']), userController.getAllUsers);

// GET /api/v1/users/:id - Get user by ID
router.get('/:id', userController.getUserById);

// POST /api/v1/users - Create user
router.post('/', requireRole(['ADMIN', 'SUPER_ADMIN']), validateRequest(createUserSchema), userController.createUser);

// PUT /api/v1/users/:id - Update user
router.put('/:id', validateRequest(updateUserSchema), userController.updateUser);

// DELETE /api/v1/users/:id - Delete user
router.delete('/:id', requireRole(['SUPER_ADMIN']), userController.deleteUser);

// PUT /api/v1/users/:id/activate - Activate user
router.put('/:id/activate', requireRole(['ADMIN', 'SUPER_ADMIN']), userController.activateUser);

// PUT /api/v1/users/:id/deactivate - Deactivate user
router.put('/:id/deactivate', requireRole(['ADMIN', 'SUPER_ADMIN']), userController.deactivateUser);

// GET /api/v1/users/role/:role - Get users by role
router.get('/role/:role', requireRole(['ADMIN', 'SUPER_ADMIN']), userController.getUsersByRole);

export default router;