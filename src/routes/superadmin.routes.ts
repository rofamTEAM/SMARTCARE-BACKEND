import { Router } from 'express';
import superAdminController from '../controllers/superadmin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All superadmin routes require authentication and SUPER_ADMIN role
router.use(authenticate);
router.use(requireRole(['SUPER_ADMIN']));

// System Metrics & Monitoring
router.get('/metrics', superAdminController.getSystemMetrics);
router.get('/health', superAdminController.getHealthStatus);
router.get('/active-users', superAdminController.getActiveUsers);

// Audit & Logs
router.get('/audit-logs', superAdminController.getAuditLogs);

// System Settings
router.get('/settings', superAdminController.getSystemSettings);
router.put('/settings', superAdminController.updateSystemSettings);

// Maintenance Mode
router.post('/maintenance-mode', superAdminController.toggleMaintenanceMode);

// Backup Management
router.post('/backup', superAdminController.createBackup);
router.get('/backups', superAdminController.getBackupHistory);

// System Alerts
router.post('/alerts', superAdminController.broadcastAlert);
router.get('/alerts', superAdminController.getSystemAlerts);

export default router;
