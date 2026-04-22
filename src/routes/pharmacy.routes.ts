import { Router } from 'express';
import * as pharmacyController from '@/controllers/pharmacy.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createMedicineSchema, updateMedicineSchema, billSchema } from '@/schemas/pharmacy.schema';

const router = Router();

router.use(authenticate);

// Stats endpoint
router.get('/stats', pharmacyController.getPharmacyStats);

// Medicine Management
// GET /api/v1/pharmacy/medicines - Get all medicines
router.get('/medicines', pharmacyController.getAllMedicines);

// GET /api/v1/pharmacy/medicines/:id - Get medicine by ID
router.get('/medicines/:id', pharmacyController.getMedicineById);

// POST /api/v1/pharmacy/medicines - Create medicine
router.post('/medicines', requireRole(['ADMIN', 'PHARMACIST']), validateRequest(createMedicineSchema), pharmacyController.createMedicine);

// PUT /api/v1/pharmacy/medicines/:id - Update medicine
router.put('/medicines/:id', requireRole(['ADMIN', 'PHARMACIST']), validateRequest(updateMedicineSchema), pharmacyController.updateMedicine);

// DELETE /api/v1/pharmacy/medicines/:id - Delete medicine
router.delete('/medicines/:id', requireRole(['ADMIN']), pharmacyController.deleteMedicine);

// Medicine Categories
// GET /api/v1/pharmacy/categories - Get medicine categories
router.get('/categories', pharmacyController.getMedicineCategories);

// POST /api/v1/pharmacy/categories - Create category
router.post('/categories', requireRole(['ADMIN', 'PHARMACIST']), pharmacyController.createMedicineCategory);

// Billing
// GET /api/v1/pharmacy/bills - Get all bills
router.get('/bills', pharmacyController.getAllBills);

// GET /api/v1/pharmacy/bills/:id - Get bill by ID
router.get('/bills/:id', pharmacyController.getBillById);

// POST /api/v1/pharmacy/bills - Create bill
router.post('/bills', requireRole(['PHARMACIST', 'ADMIN']), validateRequest(billSchema), pharmacyController.createBill);

// GET /api/v1/pharmacy/inventory - Get inventory
router.get('/inventory', requireRole(['ADMIN', 'PHARMACIST']), pharmacyController.getInventory);

// GET /api/v1/pharmacy/expiring - Get expiring medicines
router.get('/expiring', requireRole(['ADMIN', 'PHARMACIST']), pharmacyController.getExpiringMedicines);

// POST /api/v1/pharmacy/stock - Add stock
router.post('/stock', requireRole(['ADMIN', 'PHARMACIST']), pharmacyController.addStock);

// GET /api/v1/pharmacy/purchases - Get all purchases
router.get('/purchases', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: [] }));

// POST /api/v1/pharmacy/purchases - Create purchase
router.post('/purchases', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: req.body }));

// GET /api/v1/pharmacy/purchases/:id - Get purchase by ID
router.get('/purchases/:id', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: {} }));

// PUT /api/v1/pharmacy/purchases/:id - Update purchase
router.put('/purchases/:id', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: req.body }));

// DELETE /api/v1/pharmacy/purchases/:id - Delete purchase
router.delete('/purchases/:id', requireRole(['ADMIN']), async (req, res) => res.json({ success: true }));

// GET /api/v1/pharmacy/bad-stock - Get bad stock
router.get('/bad-stock', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: [] }));

// POST /api/v1/pharmacy/bad-stock - Add bad stock
router.post('/bad-stock', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: req.body }));

// GET /api/v1/pharmacy/bad-stock/:id - Get bad stock by ID
router.get('/bad-stock/:id', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: {} }));

// DELETE /api/v1/pharmacy/bad-stock/:id - Delete bad stock
router.delete('/bad-stock/:id', requireRole(['ADMIN']), async (req, res) => res.json({ success: true }));

// POST /api/v1/pharmacy/import - Import medicines
router.post('/import', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: { imported: 0 } }));

// GET /api/v1/pharmacy/suppliers - Get suppliers
router.get('/suppliers', requireRole(['ADMIN', 'PHARMACIST']), async (req, res) => res.json({ success: true, data: [] }));

export default router;