import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as recordsController from '../controllers/records.controller';

const router = Router();

router.use(authenticate);

router.get('/birth', recordsController.getBirthRecords);
router.post('/birth', recordsController.createBirthRecord);
router.get('/death', recordsController.getDeathRecords);
router.post('/death', recordsController.createDeathRecord);

export default router;