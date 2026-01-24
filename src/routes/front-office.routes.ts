import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as frontOfficeController from '../controllers/front-office.controller';

const router = Router();

router.use(authenticate);

router.get('/visitors', frontOfficeController.getVisitors);
router.post('/visitors', frontOfficeController.addVisitor);
router.get('/calls', frontOfficeController.getCalls);
router.post('/calls', frontOfficeController.logCall);
router.get('/complaints', frontOfficeController.getComplaints);
router.post('/complaints', frontOfficeController.createComplaint);
router.get('/enquiries', frontOfficeController.getEnquiries);
router.post('/enquiries', frontOfficeController.createEnquiry);

export default router;