// Add missing OPD controller functions
import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';

// Visits
export const getOpdVisits = async (req: Request, res: Response) => {
  try {
    const visits = await prisma.visitDetails.findMany({
      where: { opdId: parseInt(req.params.id) }
    });
    res.json({ success: true, data: visits } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching visits' } as ApiResponse);
  }
};

export const addOpdVisit = async (req: Request, res: Response) => {
  try {
    const visit = await prisma.visitDetails.create({
      data: { ...req.body, opdId: parseInt(req.params.id) }
    });
    res.status(201).json({ success: true, data: visit } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding visit' } as ApiResponse);
  }
};

export const getOpdVisitById = async (req: Request, res: Response) => {
  try {
    const visit = await prisma.visitDetails.findUnique({
      where: { id: parseInt(req.params.visitId) }
    });
    res.json({ success: true, data: visit } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching visit' } as ApiResponse);
  }
};

export const updateOpdVisit = async (req: Request, res: Response) => {
  try {
    const visit = await prisma.visitDetails.update({
      where: { id: parseInt(req.params.visitId) },
      data: req.body
    });
    res.json({ success: true, data: visit } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating visit' } as ApiResponse);
  }
};

// Diagnosis
export const getOpdDiagnosis = async (req: Request, res: Response) => {
  try {
    const diagnosis = await prisma.diagnosis.findMany({
      where: { patientId: parseInt(req.params.id) }
    });
    res.json({ success: true, data: diagnosis } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching diagnosis' } as ApiResponse);
  }
};

export const addOpdDiagnosis = async (req: Request, res: Response) => {
  try {
    const diagnosis = await prisma.diagnosis.create({
      data: { ...req.body, patientId: parseInt(req.params.id), reportDate: new Date() }
    });
    res.status(201).json({ success: true, data: diagnosis } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding diagnosis' } as ApiResponse);
  }
};

export const updateOpdDiagnosis = async (req: Request, res: Response) => {
  try {
    const diagnosis = await prisma.diagnosis.update({
      where: { id: parseInt(req.params.diagnosisId) },
      data: req.body
    });
    res.json({ success: true, data: diagnosis } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating diagnosis' } as ApiResponse);
  }
};

export const deleteOpdDiagnosis = async (req: Request, res: Response) => {
  try {
    await prisma.diagnosis.delete({ where: { id: parseInt(req.params.diagnosisId) } });
    res.json({ success: true, message: 'Deleted successfully' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting diagnosis' } as ApiResponse);
  }
};

// Timeline
export const getOpdTimeline = async (req: Request, res: Response) => {
  try {
    const timeline = await prisma.patientTimeline.findMany({
      where: { patientId: parseInt(req.params.id) },
      orderBy: { date: 'desc' }
    });
    res.json({ success: true, data: timeline } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching timeline' } as ApiResponse);
  }
};

export const addOpdTimeline = async (req: Request, res: Response) => {
  try {
    const timeline = await prisma.patientTimeline.create({
      data: { ...req.body, patientId: parseInt(req.params.id), date: new Date() }
    });
    res.status(201).json({ success: true, data: timeline } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding timeline' } as ApiResponse);
  }
};

export const updateOpdTimeline = async (req: Request, res: Response) => {
  try {
    const timeline = await prisma.patientTimeline.update({
      where: { id: parseInt(req.params.timelineId) },
      data: req.body
    });
    res.json({ success: true, data: timeline } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating timeline' } as ApiResponse);
  }
};

export const deleteOpdTimeline = async (req: Request, res: Response) => {
  try {
    await prisma.patientTimeline.delete({ where: { id: parseInt(req.params.timelineId) } });
    res.json({ success: true, message: 'Deleted successfully' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting timeline' } as ApiResponse);
  }
};

// Charges
export const getOpdCharges = async (req: Request, res: Response) => {
  try {
    const charges = await prisma.opdPatientCharges.findMany({
      where: { opdId: parseInt(req.params.id) }
    });
    res.json({ success: true, data: charges } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching charges' } as ApiResponse);
  }
};

export const addOpdCharge = async (req: Request, res: Response) => {
  try {
    const charge = await prisma.opdPatientCharges.create({
      data: { ...req.body, opdId: parseInt(req.params.id), date: new Date(), createdAt: new Date() }
    });
    res.status(201).json({ success: true, data: charge } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding charge' } as ApiResponse);
  }
};

export const updateOpdCharge = async (req: Request, res: Response) => {
  try {
    const charge = await prisma.opdPatientCharges.update({
      where: { id: parseInt(req.params.chargeId) },
      data: req.body
    });
    res.json({ success: true, data: charge } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating charge' } as ApiResponse);
  }
};

export const deleteOpdCharge = async (req: Request, res: Response) => {
  try {
    await prisma.opdPatientCharges.delete({ where: { id: parseInt(req.params.chargeId) } });
    res.json({ success: true, message: 'Deleted successfully' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting charge' } as ApiResponse);
  }
};

// Payments
export const getOpdPayments = async (req: Request, res: Response) => {
  try {
    const payments = await prisma.opdPayment.findMany({
      where: { opdId: parseInt(req.params.id) }
    });
    res.json({ success: true, data: payments } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching payments' } as ApiResponse);
  }
};

export const addOpdPayment = async (req: Request, res: Response) => {
  try {
    const payment = await prisma.opdPayment.create({
      data: { ...req.body, opdId: parseInt(req.params.id), date: new Date() }
    });
    res.status(201).json({ success: true, data: payment } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error adding payment' } as ApiResponse);
  }
};

// Revisit & Recheckup
export const createRevisit = async (req: Request, res: Response) => {
  try {
    const revisit = await prisma.opdDetails.create({
      data: { ...req.body, appointmentDate: new Date() }
    });
    res.status(201).json({ success: true, data: revisit } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating revisit' } as ApiResponse);
  }
};

export const createRecheckup = async (req: Request, res: Response) => {
  try {
    const recheckup = await prisma.opdDetails.create({
      data: { ...req.body, appointmentDate: new Date() }
    });
    res.status(201).json({ success: true, data: recheckup } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating recheckup' } as ApiResponse);
  }
};

// Bill
export const getOpdBill = async (req: Request, res: Response) => {
  try {
    const bill = await prisma.opdBilling.findFirst({
      where: { opdId: parseInt(req.params.id) }
    });
    res.json({ success: true, data: bill } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching bill' } as ApiResponse);
  }
};

export const generateOpdBill = async (req: Request, res: Response) => {
  try {
    const bill = await prisma.opdBilling.create({
      data: { ...req.body, opdId: parseInt(req.params.id), date: new Date() }
    });
    res.status(201).json({ success: true, data: bill } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error generating bill' } as ApiResponse);
  }
};
