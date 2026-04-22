import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as inv from '../controllers/inventory.controller';

const router = Router();
router.use(authenticate);

router.get('/items', inv.getItems);
router.post('/items', inv.createItem);
router.get('/items/:id', inv.getItemById);
router.put('/items/:id', inv.updateItem);
router.delete('/items/:id', inv.deleteItem);

router.get('/stock', inv.getStock);
router.post('/stock', inv.addStock);

router.get('/suppliers', inv.getSuppliers);
router.post('/suppliers', inv.createSupplier);
router.put('/suppliers/:id', inv.updateSupplier);
router.delete('/suppliers/:id', inv.deleteSupplier);

router.get('/issues', inv.getIssues);
router.post('/issues', inv.issueItem);
router.put('/issues/:id/return', inv.returnItem);

export default router;
