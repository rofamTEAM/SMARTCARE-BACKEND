import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as chargesController from '../controllers/charges.controller';

const router = Router();

router.use(authenticate);

router.get('/', chargesController.getCharges);
router.post('/', chargesController.createCharge);
router.get('/categories', chargesController.getChargeCategories);
router.post('/categories', chargesController.createChargeCategory);
router.get('/doctor', chargesController.getDoctorCharges);

export default router;