import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as bio from '../controllers/biometric.controller';

const router = Router();

// ZKTeco device push — no auth (device pushes directly)
router.post('/push', bio.receivePush);

// Protected endpoints
router.use(authenticate);

router.get('/devices', bio.listDevices);
router.get('/devices/:sn', bio.getDeviceInfo);
router.post('/sync-employee', bio.syncStaffToDevice);
router.delete('/employees/:empCode', bio.removeStaffFromDevice);
router.get('/logs', bio.fetchLogs);
router.post('/sync-logs', bio.syncLogsToDb);

export default router;
