import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as inventoryController from '../controllers/inventory.controller';

const router = Router();

router.use(authenticate);

router.get('/items', inventoryController.getItems);
router.post('/items', inventoryController.createItem);
router.get('/stock', inventoryController.getStock);
router.post('/stock', inventoryController.addStock);
router.get('/suppliers', inventoryController.getSuppliers);
router.post('/suppliers', inventoryController.createSupplier);
router.get('/issues', inventoryController.getIssues);
router.post('/issues', inventoryController.issueItem);

export default router;