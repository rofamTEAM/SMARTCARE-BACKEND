import { Router } from 'express';
import { EnquiryController } from '../controllers/enquiry.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const controller = new EnquiryController();

router.use(authenticate);

router.get('/:id/follow-ups', controller.getFollowUps.bind(controller));
router.post('/:id/follow-ups', controller.addFollowUp.bind(controller));
router.get('/', controller.getAll.bind(controller));
router.get('/:id', controller.getById.bind(controller));
router.post('/', controller.create.bind(controller));
router.put('/:id', controller.update.bind(controller));
router.delete('/:id', controller.delete.bind(controller));

export default router;