import { Router } from 'express';
import * as opdController from '@/controllers/opd.controller';
import * as opdExtController from '@/controllers/opd-extended.controller';
import { authenticate, requireRole } from '@/middleware/auth.middleware';
import { validateRequest } from '@/middleware/validation.middleware';
import { createOpdSchema, updateOpdSchema, prescriptionSchema } from '@/schemas/opd.schema';

const router = Router();

router.use(authenticate);

router.get('/stats', opdController.getOpdStats);
router.get('/', opdController.getAllOpdRecords);
router.get('/:id', opdController.getOpdById);
router.post('/', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(createOpdSchema), opdController.createOpd);
router.put('/:id', requireRole(['DOCTOR', 'NURSE', 'ADMIN']), validateRequest(updateOpdSchema), opdController.updateOpd);
router.delete('/:id', requireRole(['ADMIN']), opdController.deleteOpd);
router.get('/:id/prescriptions', opdController.getOpdPrescriptions);
router.post('/:id/prescriptions', requireRole(['DOCTOR']), validateRequest(prescriptionSchema), opdController.addPrescription);
router.get('/patient/:patientId', opdController.getOpdByPatient);
router.get('/:id/billing', opdController.getOpdBilling);
router.post('/:id/billing', requireRole(['ADMIN', 'ACCOUNTANT']), opdController.createOpdBilling);

router.get('/:id/visits', opdExtController.getOpdVisits);
router.post('/:id/visits', requireRole(['DOCTOR', 'NURSE']), opdExtController.addOpdVisit);
router.get('/:id/visits/:visitId', opdExtController.getOpdVisitById);
router.put('/:id/visits/:visitId', requireRole(['DOCTOR', 'NURSE']), opdExtController.updateOpdVisit);
router.post('/:id/revisit', requireRole(['DOCTOR', 'NURSE']), opdExtController.createRevisit);
router.post('/:id/recheckup', requireRole(['DOCTOR', 'NURSE']), opdExtController.createRecheckup);
router.get('/:id/diagnosis', opdExtController.getOpdDiagnosis);
router.post('/:id/diagnosis', requireRole(['DOCTOR']), opdExtController.addOpdDiagnosis);
router.put('/:id/diagnosis/:diagnosisId', requireRole(['DOCTOR']), opdExtController.updateOpdDiagnosis);
router.delete('/:id/diagnosis/:diagnosisId', requireRole(['ADMIN']), opdExtController.deleteOpdDiagnosis);
router.get('/:id/timeline', opdExtController.getOpdTimeline);
router.post('/:id/timeline', requireRole(['DOCTOR', 'NURSE']), opdExtController.addOpdTimeline);
router.put('/:id/timeline/:timelineId', requireRole(['DOCTOR', 'NURSE']), opdExtController.updateOpdTimeline);
router.delete('/:id/timeline/:timelineId', requireRole(['ADMIN']), opdExtController.deleteOpdTimeline);
router.get('/:id/charges', opdExtController.getOpdCharges);
router.post('/:id/charges', requireRole(['ADMIN', 'ACCOUNTANT']), opdExtController.addOpdCharge);
router.put('/:id/charges/:chargeId', requireRole(['ADMIN', 'ACCOUNTANT']), opdExtController.updateOpdCharge);
router.delete('/:id/charges/:chargeId', requireRole(['ADMIN']), opdExtController.deleteOpdCharge);
router.get('/:id/payments', opdExtController.getOpdPayments);
router.post('/:id/payments', requireRole(['ADMIN', 'ACCOUNTANT']), opdExtController.addOpdPayment);
router.get('/:id/bill', opdExtController.getOpdBill);
router.post('/:id/bill/generate', requireRole(['ADMIN', 'ACCOUNTANT']), opdExtController.generateOpdBill);

export default router;