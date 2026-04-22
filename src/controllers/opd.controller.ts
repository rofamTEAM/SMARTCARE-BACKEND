import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { mapCamelToSnakeKeys } from '../utils/fieldMapper';

const prisma = new PrismaClient();

export const getOpdStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [patients, visits, revenue] = await Promise.all([
      prisma.opd_details.count().catch(() => 0),
      (prisma as any).opd_visits?.count?.().catch(() => 0) || 0,
      (prisma as any).opd_charges?.aggregate?.({ _sum: { amount: true } }).catch(() => ({ _sum: { amount: 0 } })) || { _sum: { amount: 0 } }
    ]);
    res.json({ success: true, data: { patients, visits, revenue: revenue._sum?.amount || 0 } });
  } catch (error: any) {
    res.json({ success: true, data: { patients: 0, visits: 0, revenue: 0 } });
  }
};

export const getAllOpdRecords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, patientId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (patientId) where.patient_id = parseInt(String(patientId));
    if (search) where.OR = [{ opd_no: { contains: String(search), mode: 'insensitive' } }, { patient_name: { contains: String(search), mode: 'insensitive' } }];
    const [records, total] = await Promise.all([
      prisma.opd_details.findMany({ where, skip, take: Number(limit), orderBy: { appointment_date: 'desc' } }),
      prisma.opd_details.count({ where })
    ]);
    res.json({ success: true, data: { records, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getOpdById = async (req: Request, res: Response): Promise<void> => {
  try {
    const record = await prisma.opd_details.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!record) { res.status(404).json({ success: false, message: 'OPD record not found' }); return; }
    res.json({ success: true, data: { record } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createOpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const mappedData = mapCamelToSnakeKeys({
      ...req.body,
      opdNo: `OPD${Date.now()}`,
      appointmentDate: req.body.appointmentDate ? new Date(req.body.appointmentDate) : new Date()
    });
    const record = await prisma.opd_details.create({ data: mappedData });
    res.status(201).json({ success: true, message: 'OPD record created successfully', data: { record } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateOpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const record = await prisma.opd_details.update({ where: { id: parseInt(req.params.id) }, data: mappedData });
    res.json({ success: true, message: 'OPD record updated successfully', data: { record } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteOpd = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.opdDetails.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'OPD record deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getOpdPrescriptions = async (req: Request, res: Response): Promise<void> => {
  try {
    const prescriptions = await prisma.prescription.findMany({ where: { opdId: parseInt(req.params.id) } });
    res.json({ success: true, data: { prescriptions } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const addPrescription = async (req: Request, res: Response): Promise<void> => {
  try {
    const prescription = await prisma.prescription.create({ data: { ...req.body, opdId: parseInt(req.params.id) } });
    res.status(201).json({ success: true, message: 'Prescription added', data: { prescription } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getOpdByPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const records = await prisma.opdDetails.findMany({ where: { patientId: parseInt(req.params.patientId) }, orderBy: { appointmentDate: 'desc' } });
    res.json({ success: true, data: { records } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getOpdBilling = async (req: Request, res: Response): Promise<void> => {
  try {
    const billing = await prisma.opdBilling.findFirst({ where: { opdId: parseInt(req.params.id) } });
    res.json({ success: true, data: { billing } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createOpdBilling = async (req: Request, res: Response): Promise<void> => {
  try {
    const billing = await prisma.opdBilling.create({ data: { ...req.body, opdId: parseInt(req.params.id), date: new Date() } });
    res.status(201).json({ success: true, message: 'OPD billing created', data: { billing } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};
