import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as ambulanceController from '../controllers/ambulance.controller';

const router = Router();
router.use(authenticate);

router.get('/vehicles', ambulanceController.getVehicles);
router.post('/vehicles', ambulanceController.createVehicle);
router.get('/vehicles/:id', ambulanceController.getVehicleById);
router.put('/vehicles/:id', ambulanceController.updateVehicle);
router.delete('/vehicles/:id', ambulanceController.deleteVehicle);

router.get('/calls', ambulanceController.getCalls);
router.post('/calls', ambulanceController.createCall);
router.get('/calls/:id', ambulanceController.getCallById);
router.put('/calls/:id', ambulanceController.updateCall);
router.delete('/calls/:id', ambulanceController.deleteCall);

export default router;
