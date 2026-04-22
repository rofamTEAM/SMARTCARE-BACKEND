import { Router } from 'express';
import { VehiclesController } from '../controllers/vehicles.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new VehiclesController();

router.use(authenticate);

router.get('/available', controller.getAvailable.bind(controller));
router.get('/', controller.getAll.bind(controller));
router.get('/:id', controller.getById.bind(controller));
router.post('/', controller.create.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;