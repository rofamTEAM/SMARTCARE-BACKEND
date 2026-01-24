import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { loginSchema, registerSchema, changePasswordSchema } from '../schemas/auth.schema';

const router = Router();

// POST /api/v1/auth/login - User login
router.post('/login', validateRequest(loginSchema), authController.login);

// POST /api/v1/auth/register - User registration
router.post('/register', validateRequest(registerSchema), authController.register);

// POST /api/v1/auth/logout - User logout
router.post('/logout', authenticate, authController.logout);

// POST /api/v1/auth/refresh - Refresh token
router.post('/refresh', authController.refreshToken);

// POST /api/v1/auth/forgot-password - Forgot password
router.post('/forgot-password', authController.forgotPassword);

// POST /api/v1/auth/reset-password - Reset password
router.post('/reset-password', authController.resetPassword);

// PUT /api/v1/auth/change-password - Change password
router.put('/change-password', authenticate, validateRequest(changePasswordSchema), authController.changePassword);

// GET /api/v1/auth/me - Get current user
router.get('/me', authenticate, authController.getCurrentUser);

export default router;