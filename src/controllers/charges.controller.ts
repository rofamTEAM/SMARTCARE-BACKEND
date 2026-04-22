import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getCharges = async (req: Request, res: Response) => {
  try {
    const charges = await prisma.charges.findMany();
    res.json({ success: true, data: charges });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch charges' });
  }
};

export const createCharge = async (req: Request, res: Response) => {
  try {
    const chargeData = {
      ...req.body,
      date: new Date(req.body.date)
    };
    const charge = await prisma.charges.create({ data: chargeData });
    res.status(201).json({ 
      success: true, 
      message: 'Charge created successfully',
      data: { charge } 
    });
  } catch (error) {
    console.error('Create charge error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create charge',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getChargeCategories = async (req: Request, res: Response) => {
  try {
    const categories = await (prisma as any).charge_categories.findMany();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch charge categories' });
  }
};

export const createChargeCategory = async (req: Request, res: Response) => {
  try {
    const category = await (prisma as any).charge_categories.create({ data: req.body });
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create charge category' });
  }
};

export const getDoctorCharges = async (req: Request, res: Response) => {
  try {
    const charges = await (prisma as any).consult_charges.findMany();
    res.json({ success: true, data: charges });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctor charges' });
  }
};