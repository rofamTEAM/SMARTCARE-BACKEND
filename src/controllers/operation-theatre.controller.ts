import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getOperationTheatreStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [surgeries, scheduled, completed] = await Promise.all([
      (prisma as any).operation_theatre?.count?.().catch(() => 0) || 0,
      (prisma as any).operation_theatre?.count?.({ where: { status: 'scheduled' } }).catch(() => 0) || 0,
      (prisma as any).operation_theatre?.count?.({ where: { status: 'completed' } }).catch(() => 0) || 0
    ]);
    res.json({ success: true, data: { surgeries, scheduled, completed } });
  } catch (error: any) {
    res.json({ success: true, data: { surgeries: 0, scheduled: 0, completed: 0 } });
  }
};

export const getAllOT = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).operation_theatre.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch OT records' });
  }
};

export const getOTById = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).operation_theatre.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'OT record not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch OT record' });
  }
};

export const createOT = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).operation_theatre.create({
      data: { ...req.body, generated_by: req.user?.id || 1 }
    });
    res.status(201).json({ success: true, message: 'OT record created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create OT record', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateOT = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).operation_theatre.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'OT record updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update OT record' });
  }
};

export const deleteOT = async (req: Request, res: Response) => {
  try {
    await (prisma as any).operation_theatre.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'OT record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete OT record' });
  }
};

export const getOTConsultants = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).gyna_consultant_register.findMany({ where: { patient_id: parseInt(req.params.patientId) } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch OT consultants' });
  }
};

export const addOTConsultant = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).gyna_consultant_register.create({
      data: { ...req.body, patient_id: parseInt(req.params.patientId) }
    });
    res.status(201).json({ success: true, message: 'Consultant added successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add consultant', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateOTConsultant = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).gyna_consultant_register.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Consultant updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update consultant' });
  }
};

export const deleteOTConsultant = async (req: Request, res: Response) => {
  try {
    await (prisma as any).gyna_consultant_register.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Consultant deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete consultant' });
  }
};
