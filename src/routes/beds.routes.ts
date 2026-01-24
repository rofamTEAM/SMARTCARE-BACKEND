import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as bedsController from '../controllers/beds.controller';

const router = Router();

router.use(authenticate);

router.get('/', bedsController.getBeds);
router.post('/', bedsController.createBed);
router.get('/available', bedsController.getAvailableBeds);
router.get('/groups', bedsController.getBedGroups);
router.get('/types', bedsController.getBedTypes);

export default router;