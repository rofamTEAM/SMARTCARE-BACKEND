import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getBeds = async (req: Request, res: Response) => {
  try {
    const beds = await prisma.bed.findMany();
    res.json({ success: true, data: beds });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch beds' });
  }
};

export const createBed = async (req: Request, res: Response) => {
  try {
    const bed = await prisma.bed.create({ data: req.body });
    res.json({ success: true, data: bed });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create bed' });
  }
};

export const getAvailableBeds = async (req: Request, res: Response) => {
  try {
    const beds = await prisma.bed.findMany({
      where: { is_active: 'yes' }
    });
    res.json({ success: true, data: beds });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch available beds' });
  }
};

export const getBedGroups = async (req: Request, res: Response) => {
  try {
    const groups = await (prisma as any).bed_group.findMany();
    res.json({ success: true, data: groups });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bed groups' });
  }
};

export const getBedTypes = async (req: Request, res: Response) => {
  try {
    const types = await (prisma as any).bed_type.findMany();
    res.json({ success: true, data: types });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bed types' });
  }
};