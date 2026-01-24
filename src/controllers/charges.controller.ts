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
    const charge = await prisma.charges.create({ data: req.body });
    res.json({ success: true, data: charge });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create charge' });
  }
};

export const getChargeCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.chargeCategories.findMany();
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch charge categories' });
  }
};

export const createChargeCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.chargeCategories.create({ data: req.body });
    res.json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create charge category' });
  }
};

export const getDoctorCharges = async (req: Request, res: Response) => {
  try {
    const charges = await prisma.consultCharges.findMany();
    res.json({ success: true, data: charges });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch doctor charges' });
  }
};