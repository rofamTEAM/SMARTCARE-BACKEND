import { Router } from 'express';
import * as s from '../controllers/staff.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/disabled/list', s.getDisabledStaff);
router.get('/attendance/list', s.getAttendanceList);
router.post('/attendance/submit', s.submitAttendance);
router.put('/attendance/:id', s.updateAttendance);
router.get('/payroll/list', s.getPayrollList);
router.post('/payroll/generate', s.generatePayroll);
router.post('/payroll/:id/pay', s.payPayroll);
router.get('/payroll/:id/payslip', s.getPayslip);
router.post('/payroll/:id/revert', s.revertPayroll);
router.get('/leaves/list', s.getLeavesList);
router.post('/leaves/apply', s.applyLeave);
router.put('/leaves/:id/approve', s.approveLeave);
router.put('/leaves/:id/disapprove', s.disapproveLeave);

router.get('/', s.getAllStaff);
router.post('/', s.createStaff);
router.get('/:id/profile', s.getStaffProfile);
router.get('/:id/documents', s.getStaffDocuments);
router.post('/:id/documents', s.addStaffDocument);
router.delete('/:id/documents/:docId', s.deleteStaffDocument);
router.put('/:id/disable', s.disableStaff);
router.put('/:id/enable', s.enableStaff);
router.get('/:id', s.getStaffById);
router.put('/:id', s.updateStaff);
router.delete('/:id', s.deleteStaff);

export default router;
