import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Postal (DispatchReceive model, type = 'receive' or 'dispatch')
export const getPostal = (type: string) => async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).dispatch_receive.findMany({ where: { type }, orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: `Failed to fetch postal ${type}` });
  }
};

export const getPostalById = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).dispatch_receive.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'Postal record not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch postal record' });
  }
};

export const createPostal = (type: string) => async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).dispatch_receive.create({ data: { ...req.body, type } });
    res.status(201).json({ success: true, message: 'Postal record created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create postal record', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updatePostal = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).dispatch_receive.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Postal record updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update postal record' });
  }
};

export const deletePostal = async (req: Request, res: Response) => {
  try {
    await (prisma as any).dispatch_receive.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Postal record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete postal record' });
  }
};
