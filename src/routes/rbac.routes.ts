import { Router } from 'express';
import * as rbacController from '../controllers/rbac.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// Permission checks
router.post('/check-permission', rbacController.checkPermission);
router.post('/check-step-access', rbacController.checkStepAccess);

// User permissions
router.get('/user/:userId/feature/:feature', rbacController.getUserFeaturePermissions);
router.get('/user/:userId/accesses', rbacController.getUserAccesses);

// Grant/Revoke access (SUPER_ADMIN only)
router.post('/grant-access', rbacController.grantAccess);
router.post('/revoke-access', rbacController.revokeAccess);

// Role permissions (SUPER_ADMIN only)
router.put('/role-permission', rbacController.updateRolePermission);
router.get('/role/:role/permissions', rbacController.getRolePermissions);

// Features
router.get('/features', rbacController.getAllFeatures);
router.get('/module/:module/features', rbacController.getModuleFeatures);

// Access queries
router.get('/access-users', rbacController.getUsersWithAccess);

// Dashboard summary (SUPER_ADMIN only)
router.get('/dashboard/access-summary', rbacController.getDashboardAccessSummary);

export default router;
