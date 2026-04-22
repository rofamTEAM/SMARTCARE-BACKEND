import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as setupController from '../controllers/setup.controller';

const router = Router();
router.use(authenticate);

// Charge Categories
router.get('/charge-categories', setupController.getChargeCategories);
router.post('/charge-categories', setupController.createChargeCategory);
router.put('/charge-categories/:id', setupController.updateChargeCategory);
router.delete('/charge-categories/:id', setupController.deleteChargeCategory);

// Floors
router.get('/floors', setupController.getFloors);
router.post('/floors', setupController.createFloor);
router.put('/floors/:id', setupController.updateFloor);
router.delete('/floors/:id', setupController.deleteFloor);

// Bed Groups
router.get('/bed-groups', setupController.getBedGroups);
router.post('/bed-groups', setupController.createBedGroup);
router.put('/bed-groups/:id', setupController.updateBedGroup);
router.delete('/bed-groups/:id', setupController.deleteBedGroup);

// Bed Types
router.get('/bed-types', setupController.getBedTypes);
router.post('/bed-types', setupController.createBedType);
router.put('/bed-types/:id', setupController.updateBedType);
router.delete('/bed-types/:id', setupController.deleteBedType);

// Complaint Types
router.get('/complaint-types', setupController.getComplaintTypes);
router.post('/complaint-types', setupController.createComplaintType);
router.put('/complaint-types/:id', setupController.updateComplaintType);
router.delete('/complaint-types/:id', setupController.deleteComplaintType);

// Medicine Categories
router.get('/medicine-categories', setupController.getMedicineCategories);
router.post('/medicine-categories', setupController.createMedicineCategory);
router.put('/medicine-categories/:id', setupController.updateMedicineCategory);
router.delete('/medicine-categories/:id', setupController.deleteMedicineCategory);

// Income Heads
router.get('/income-heads', setupController.getIncomeHeads);
router.post('/income-heads', setupController.createIncomeHead);
router.put('/income-heads/:id', setupController.updateIncomeHead);
router.delete('/income-heads/:id', setupController.deleteIncomeHead);

// Expense Heads
router.get('/expense-heads', setupController.getExpenseHeads);
router.post('/expense-heads', setupController.createExpenseHead);
router.put('/expense-heads/:id', setupController.updateExpenseHead);
router.delete('/expense-heads/:id', setupController.deleteExpenseHead);

// Leave Types
router.get('/leave-types', setupController.getLeaveTypes);
router.post('/leave-types', setupController.createLeaveType);
router.put('/leave-types/:id', setupController.updateLeaveType);
router.delete('/leave-types/:id', setupController.deleteLeaveType);

// Item Categories
router.get('/item-categories', setupController.getItemCategories);
router.post('/item-categories', setupController.createItemCategory);
router.put('/item-categories/:id', setupController.updateItemCategory);
router.delete('/item-categories/:id', setupController.deleteItemCategory);

// Item Stores
router.get('/item-stores', setupController.getItemStores);
router.post('/item-stores', setupController.createItemStore);
router.put('/item-stores/:id', setupController.updateItemStore);
router.delete('/item-stores/:id', setupController.deleteItemStore);

// Item Suppliers
router.get('/item-suppliers', setupController.getItemSuppliers);
router.post('/item-suppliers', setupController.createItemSupplier);
router.put('/item-suppliers/:id', setupController.updateItemSupplier);
router.delete('/item-suppliers/:id', setupController.deleteItemSupplier);

// Languages
router.get('/languages', setupController.getLanguages);
router.post('/languages', setupController.createLanguage);
router.put('/languages/:id', setupController.updateLanguage);
router.delete('/languages/:id', setupController.deleteLanguage);

export default router;
