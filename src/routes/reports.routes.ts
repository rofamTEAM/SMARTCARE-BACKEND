import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as reports from '../controllers/reports.controller';

const router = Router();
router.use(authenticate);

router.get('/transaction', reports.transactionReport);
router.get('/appointment', reports.appointmentReport);
router.get('/opd', reports.opdReport);
router.get('/ipd', reports.ipdReport);
router.get('/discharged-patient', reports.dischargedPatientReport);
router.get('/pharmacy-bill', reports.pharmacyBillReport);
router.get('/expiry-medicine', reports.expiryMedicineReport);
router.get('/pathology-patient', reports.pathologyPatientReport);
router.get('/radiology-patient', reports.radiologyPatientReport);
router.get('/ot', reports.otReport);
router.get('/blood-issue', reports.bloodIssueReport);
router.get('/blood-donor', reports.bloodDonorReport);
router.get('/tpa', reports.tpaReport);
router.get('/income', reports.incomeReport);
router.get('/income-group', reports.incomeGroupReport);
router.get('/expense', reports.expenseReport);
router.get('/expense-group', reports.expenseGroupReport);
router.get('/ambulance', reports.ambulanceReport);
router.get('/birth', reports.birthReport);
router.get('/death', reports.deathReport);
router.get('/payroll-month', reports.payrollMonthReport);
router.get('/payroll', reports.payrollReport);
router.get('/staff-attendance', reports.staffAttendanceReport);
router.get('/user-log', reports.userLogReport);
router.get('/patient-credential', reports.patientCredentialReport);
router.get('/inventory-stock', reports.inventoryStockReport);
router.get('/inventory-item', reports.inventoryItemReport);
router.get('/inventory-issue', reports.inventoryIssueReport);

export default router;
