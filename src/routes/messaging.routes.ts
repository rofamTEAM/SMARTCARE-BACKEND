import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as msg from '../controllers/messaging.controller';

const router = Router();
router.use(authenticate);

// Notice Board
router.get('/notices', msg.getNotices);
router.post('/notices', msg.createNotice);
router.get('/notices/:id', msg.getNoticeById);
router.put('/notices/:id', msg.updateNotice);
router.delete('/notices/:id', msg.deleteNotice);

// Messages
router.get('/messages', msg.getMessages);
router.post('/messages', msg.sendMessage);
router.delete('/messages/:id', msg.deleteMessage);

export default router;
