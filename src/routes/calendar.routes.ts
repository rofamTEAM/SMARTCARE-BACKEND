import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as cal from '../controllers/calendar.controller';

const router = Router();
router.use(authenticate);

// Events
router.get('/events', cal.getEvents);
router.post('/events', cal.createEvent);
router.get('/events/:id', cal.getEventById);
router.put('/events/:id', cal.updateEvent);
router.delete('/events/:id', cal.deleteEvent);

// Todos
router.get('/todos', cal.getTodos);
router.post('/todos', cal.createTodo);
router.put('/todos/:id', cal.updateTodo);
router.delete('/todos/:id', cal.deleteTodo);

export default router;
