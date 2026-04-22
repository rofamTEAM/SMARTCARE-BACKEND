import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Consultants
export const getConsultants = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).consultant_register.findMany({ where: { ipd_id: parseInt(req.params.id) } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch consultants' });
  }
};

export const addConsultant = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).consultant_register.create({
      data: { ...req.body, ipd_id: parseInt(req.params.id) }
    });
    res.status(201).json({ success: true, message: 'Consultant added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add consultant', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateConsultant = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).consultant_register.update({ where: { id: parseInt(req.params.consultantId) }, data: req.body });
    res.json({ success: true, message: 'Consultant updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update consultant' });
  }
};

export const deleteConsultant = async (req: Request, res: Response) => {
  try {
    await (prisma as any).consultant_register.delete({ where: { id: parseInt(req.params.consultantId) } });
    res.json({ success: true, message: 'Consultant deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete consultant' });
  }
};

// Diagnosis
export const getDiagnosis = async (req: Request, res: Response) => {
  try {
    const data = await prisma.diagnosis.findMany({ where: { patient_id: parseInt(req.params.id) } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch diagnosis' });
  }
};

export const addDiagnosis = async (req: Request, res: Response) => {
  try {
    const data = await prisma.diagnosis.create({
      data: { ...req.body, patient_id: parseInt(req.params.id), report_date: new Date(req.body.reportDate) }
    });
    res.status(201).json({ success: true, message: 'Diagnosis added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add diagnosis', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateDiagnosis = async (req: Request, res: Response) => {
  try {
    const data = await prisma.diagnosis.update({ where: { id: parseInt(req.params.diagnosisId) }, data: req.body });
    res.json({ success: true, message: 'Diagnosis updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update diagnosis' });
  }
};

export const deleteDiagnosis = async (req: Request, res: Response) => {
  try {
    await prisma.diagnosis.delete({ where: { id: parseInt(req.params.diagnosisId) } });
    res.json({ success: true, message: 'Diagnosis deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete diagnosis' });
  }
};

// Timeline
export const getTimeline = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).patient_timeline.findMany({ where: { patient_id: parseInt(req.params.id) }, orderBy: { timeline_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch timeline' });
  }
};

export const addTimeline = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).patient_timeline.create({
      data: { ...req.body, patient_id: parseInt(req.params.id), timeline_date: new Date(req.body.timelineDate), date: new Date(req.body.date || req.body.timelineDate) }
    });
    res.status(201).json({ success: true, message: 'Timeline entry added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add timeline entry', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateTimeline = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).patient_timeline.update({ where: { id: parseInt(req.params.timelineId) }, data: req.body });
    res.json({ success: true, message: 'Timeline entry updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update timeline entry' });
  }
};

export const deleteTimeline = async (req: Request, res: Response) => {
  try {
    await (prisma as any).patient_timeline.delete({ where: { id: parseInt(req.params.timelineId) } });
    res.json({ success: true, message: 'Timeline entry deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete timeline entry' });
  }
};

// Charges
export const getCharges = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).ipd_patient_charges.findMany({ where: { ipd_id: parseInt(req.params.id) } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch charges' });
  }
};

export const addCharge = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).ipd_patient_charges.create({
      data: { ...req.body, ipd_id: parseInt(req.params.id) }
    });
    res.status(201).json({ success: true, message: 'Charge added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add charge', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateCharge = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).ipd_patient_charges.update({ where: { id: parseInt(req.params.chargeId) }, data: req.body });
    res.json({ success: true, message: 'Charge updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update charge' });
  }
};

export const deleteCharge = async (req: Request, res: Response) => {
  try {
    await (prisma as any).ipd_patient_charges.delete({ where: { id: parseInt(req.params.chargeId) } });
    res.json({ success: true, message: 'Charge deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete charge' });
  }
};

// Payments
export const getPayments = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).payment.findMany({ where: { ipd_id: parseInt(req.params.id) }, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payments' });
  }
};

export const addPayment = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).payment.create({
      data: { ...req.body, ipd_id: parseInt(req.params.id), date: new Date(req.body.date) }
    });
    res.status(201).json({ success: true, message: 'Payment added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add payment', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

// Bill
export const getIpdBill = async (req: Request, res: Response) => {
  try {
    const bill = await (prisma as any).ipd_billing.findFirst({ where: { ipd_id: parseInt(req.params.id) } });
    const charges = await (prisma as any).ipd_patient_charges.findMany({ where: { ipd_id: parseInt(req.params.id) } });
    const payments = await (prisma as any).payment.findMany({ where: { ipd_id: parseInt(req.params.id) } });
    res.json({ success: true, data: { bill, charges, payments } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bill' });
  }
};

export const generateBill = async (req: Request, res: Response) => {
  try {
    const bill = await (prisma as any).ipd_billing.create({
      data: { ...req.body, ipd_id: parseInt(req.params.id), date: new Date(req.body.date), generated_by: req.user?.id || 1 }
    });
    await (prisma as any).ipd_details.update({ where: { id: parseInt(req.params.id) }, data: { discharged: 'yes', discharged_date: new Date() } });
    res.status(201).json({ success: true, message: 'Bill generated and patient discharged', data: bill });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate bill', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const revertBill = async (req: Request, res: Response) => {
  try {
    await (prisma as any).ipd_billing.deleteMany({ where: { ipd_id: parseInt(req.params.id) } });
    await (prisma as any).ipd_details.update({ where: { id: parseInt(req.params.id) }, data: { discharged: 'no' } });
    res.json({ success: true, message: 'Bill reverted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to revert bill' });
  }
};

// Discharged patients
export const getDischargedPatients = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).ipd_details.findMany({ where: { discharged: 'yes' }, orderBy: { discharged_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch discharged patients' });
  }
};
