const express = require('express');
const router = express.Router();

// Controllers
const adminController = require('../controllers/adminController');
const medicalController = require('../controllers/medicalController');
const pharmacyController = require('../controllers/pharmacyController');
const billingController = require('../controllers/billingController');

// Middleware
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Apply authentication to all admin routes
router.use(auth);
router.use(adminAuth);

// Dashboard
router.get('/dashboard/stats', adminController.getDashboardStats);

// Staff Management
router.post('/staff', adminController.createStaff);
router.get('/staff', adminController.getStaff);
router.put('/staff/:id', adminController.updateStaff);
router.delete('/staff/:id', adminController.deleteStaff);

// Patient Management
router.post('/patients', adminController.createPatient);
router.get('/patients', adminController.getPatients);
router.put('/patients/:id', adminController.updatePatient);
router.delete('/patients/:id', adminController.deletePatient);

// Appointment Management
router.post('/appointments', adminController.createAppointment);
router.get('/appointments', adminController.getAppointments);
router.put('/appointments/:id', adminController.updateAppointment);

// Department Management
router.post('/departments', adminController.createDepartment);
router.get('/departments', adminController.getDepartments);
router.put('/departments/:id', adminController.updateDepartment);

// Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

// Medical Routes
// OPD Management
router.post('/opd', medicalController.createOPD);
router.get('/opd', medicalController.getOPDs);
router.put('/opd/:id', medicalController.updateOPD);

// IPD Management
router.post('/ipd', medicalController.createIPD);
router.get('/ipd', medicalController.getIPDs);
router.put('/ipd/:id/discharge', medicalController.dischargePatient);

// Medical Records
router.post('/medical-records', medicalController.createMedicalRecord);
router.get('/medical-records', medicalController.getMedicalRecords);

// Prescriptions
router.post('/prescriptions', medicalController.createPrescription);
router.get('/prescriptions', medicalController.getPrescriptions);
router.put('/prescriptions/:id', medicalController.updatePrescription);

// Lab Results
router.post('/lab-results', medicalController.createLabResult);
router.get('/lab-results', medicalController.getLabResults);
router.put('/lab-results/:id', medicalController.updateLabResult);

// Pharmacy Routes
// Medicine Categories
router.post('/pharmacy/categories', pharmacyController.createMedicineCategory);
router.get('/pharmacy/categories', pharmacyController.getMedicineCategories);

// Medicines
router.post('/pharmacy/medicines', pharmacyController.createMedicine);
router.get('/pharmacy/medicines', pharmacyController.getMedicines);
router.put('/pharmacy/medicines/:id', pharmacyController.updateMedicine);
router.get('/pharmacy/medicines/search', pharmacyController.searchMedicines);

// Medicine Batches
router.post('/pharmacy/batches', pharmacyController.addMedicineBatch);
router.get('/pharmacy/batches', pharmacyController.getMedicineBatches);

// Suppliers
router.post('/pharmacy/suppliers', pharmacyController.createSupplier);
router.get('/pharmacy/suppliers', pharmacyController.getSuppliers);

// Purchases
router.post('/pharmacy/purchases', pharmacyController.createPurchase);
router.get('/pharmacy/purchases', pharmacyController.getPurchases);

// Pharmacy Bills
router.post('/pharmacy/bills', pharmacyController.createPharmacyBill);
router.get('/pharmacy/bills', pharmacyController.getPharmacyBills);

// Stock Reports
router.get('/pharmacy/stock-report', pharmacyController.getStockReport);

// Billing Routes
// Payment Methods
router.post('/billing/payment-methods', billingController.createPaymentMethod);
router.get('/billing/payment-methods', billingController.getPaymentMethods);

// Charges
router.post('/billing/charges', billingController.createCharge);
router.get('/billing/charges', billingController.getCharges);

// OPD Billing
router.post('/billing/opd', billingController.createOPDBill);
router.get('/billing/opd', billingController.getOPDBills);

// IPD Billing
router.post('/billing/ipd', billingController.createIPDBill);

// Payments
router.post('/billing/payments', billingController.createPayment);
router.get('/billing/payments', billingController.getPayments);
router.put('/billing/payments/:id/status', billingController.updatePaymentStatus);

// Income Management
router.post('/billing/income-heads', billingController.createIncomeHead);
router.post('/billing/incomes', billingController.createIncome);
router.get('/billing/incomes', billingController.getIncomes);

// Expense Management
router.post('/billing/expense-heads', billingController.createExpenseHead);
router.post('/billing/expenses', billingController.createExpense);
router.get('/billing/expenses', billingController.getExpenses);

// Financial Reports
router.get('/billing/financial-summary', billingController.getFinancialSummary);

module.exports = router;