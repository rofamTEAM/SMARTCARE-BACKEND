import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ambulanceController from '../controllers/ambulance.controller';

const router = Router();

router.use(authenticate);

router.get('/vehicles', ambulanceController.getVehicles);
router.post('/vehicles', ambulanceController.createVehicle);
router.get('/calls', ambulanceController.getCalls);
router.post('/calls', ambulanceController.createCall);

export default router;