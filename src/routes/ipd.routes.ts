import { Router } from 'express';
import * as ipdController from '@/controllers/ipd.controller';
import * as sub from '@/controllers/ipd-subresources.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createIpdSchema, updateIpdSchema } from '@/schemas/ipd.schema';

const router = Router();
router.use(authenticate);

// Stats endpoint
router.get('/stats', ipdController.getIpdStats);

// Core IPD CRUD
router.get('/', ipdController.getAllIpdRecords);
router.post('/', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(createIpdSchema), ipdController.createIpd);
router.get('/discharged/list', sub.getDischargedPatients);
router.get('/patient/:patientId', ipdController.getIpdByPatient);
router.get('/:id', ipdController.getIpdById);
router.put('/:id', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(updateIpdSchema), ipdController.updateIpd);
router.delete('/:id', requireRole(['ADMIN']), ipdController.deleteIpd);
router.put('/:id/discharge', requireRole(['DOCTOR', 'ADMIN']), ipdController.dischargePatient);

// Billing
router.get('/:id/billing', ipdController.getIpdBilling);
router.post('/:id/billing', requireRole(['ADMIN', 'ACCOUNTANT']), ipdController.createIpdBilling);

// Prescriptions
router.get('/:id/prescriptions', ipdController.getIpdPrescriptions);
router.post('/:id/prescriptions', requireRole(['DOCTOR']), ipdController.addIpdPrescription);

// Consultants
router.get('/:id/consultants', sub.getConsultants);
router.post('/:id/consultants', requireRole(['DOCTOR']), sub.addConsultant);
router.put('/:id/consultants/:consultantId', requireRole(['DOCTOR']), sub.updateConsultant);
router.delete('/:id/consultants/:consultantId', requireRole(['ADMIN']), sub.deleteConsultant);

// Diagnosis
router.get('/:id/diagnosis', sub.getDiagnosis);
router.post('/:id/diagnosis', requireRole(['DOCTOR']), sub.addDiagnosis);
router.put('/:id/diagnosis/:diagnosisId', requireRole(['DOCTOR']), sub.updateDiagnosis);
router.delete('/:id/diagnosis/:diagnosisId', requireRole(['ADMIN']), sub.deleteDiagnosis);

// Timeline
router.get('/:id/timeline', sub.getTimeline);
router.post('/:id/timeline', requireRole(['DOCTOR', 'NURSE']), sub.addTimeline);
router.put('/:id/timeline/:timelineId', requireRole(['DOCTOR', 'NURSE']), sub.updateTimeline);
router.delete('/:id/timeline/:timelineId', requireRole(['ADMIN']), sub.deleteTimeline);

// Charges
router.get('/:id/charges', sub.getCharges);
router.post('/:id/charges', requireRole(['ADMIN', 'ACCOUNTANT']), sub.addCharge);
router.put('/:id/charges/:chargeId', requireRole(['ADMIN', 'ACCOUNTANT']), sub.updateCharge);
router.delete('/:id/charges/:chargeId', requireRole(['ADMIN']), sub.deleteCharge);

// Payments
router.get('/:id/payments', sub.getPayments);
router.post('/:id/payments', requireRole(['ADMIN', 'ACCOUNTANT']), sub.addPayment);

// Bill
router.get('/:id/bill', sub.getIpdBill);
router.post('/:id/bill/generate', requireRole(['ADMIN', 'ACCOUNTANT']), sub.generateBill);
router.post('/:id/bill/revert', requireRole(['ADMIN']), sub.revertBill);

export default router;
