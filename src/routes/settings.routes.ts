import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const settingsController = new SettingsController();

router.use(authenticate);

router.get('/', settingsController.getSettings);
router.post('/', settingsController.saveSettings);
router.put('/', settingsController.updateSettings);

router.get('/email-config', settingsController.getEmailConfig);
router.put('/email-config', settingsController.updateEmailConfig);

router.get('/sms-config', settingsController.getSmsConfig);
router.put('/sms-config', settingsController.updateSmsConfig);

router.post('/test-email', settingsController.testEmailConfig);
router.post('/test-sms', settingsController.testSmsConfig);

router.post('/backup', settingsController.createBackup);
router.post('/restore', settingsController.restoreBackup);

export default router;