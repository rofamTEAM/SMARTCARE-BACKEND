import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as fo from '../controllers/frontoffice.controller';
import * as frontOfficeCtrl from '../controllers/front-office.controller';

const router = Router();
router.use(authenticate);

// Appointments
router.get('/appointments', frontOfficeCtrl.getVisitors || ((req, res) => res.json({ success: true, data: [] })));
router.post('/appointments', frontOfficeCtrl.addVisitor || ((req, res) => res.json({ success: true, data: req.body })));
router.get('/appointments/:id', ((req, res) => res.json({ success: true, data: {} })));
router.put('/appointments/:id', ((req, res) => res.json({ success: true, data: req.body })));
router.delete('/appointments/:id', ((req, res) => res.json({ success: true })));

// Postal Receive
router.get('/postal/receive', fo.getPostal('receive'));
router.post('/postal/receive', fo.createPostal('receive'));
router.get('/postal/receive/:id', fo.getPostalById);
router.put('/postal/receive/:id', fo.updatePostal);
router.delete('/postal/receive/:id', fo.deletePostal);

// Postal Dispatch
router.get('/postal/dispatch', fo.getPostal('dispatch'));
router.post('/postal/dispatch', fo.createPostal('dispatch'));
router.get('/postal/dispatch/:id', fo.getPostalById);
router.put('/postal/dispatch/:id', fo.updatePostal);
router.delete('/postal/dispatch/:id', fo.deletePostal);

// Visitors (from front-office controller)
router.get('/visitors', frontOfficeCtrl.getVisitors);
router.post('/visitors', frontOfficeCtrl.addVisitor);

// Phone Calls
router.get('/calls', frontOfficeCtrl.getCalls);
router.post('/calls', frontOfficeCtrl.logCall);

export default router;
