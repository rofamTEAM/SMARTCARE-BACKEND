import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getBirthRecords = async (req: Request, res: Response) => {
  try {
    const records = await prisma.birthReport.findMany();
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch birth records' });
  }
};

export const createBirthRecord = async (req: Request, res: Response) => {
  try {
    const record = await prisma.birthReport.create({ data: req.body });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create birth record' });
  }
};

export const getDeathRecords = async (req: Request, res: Response) => {
  try {
    const records = await prisma.deathReport.findMany();
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch death records' });
  }
};

export const createDeathRecord = async (req: Request, res: Response) => {
  try {
    const record = await prisma.deathReport.create({ data: req.body });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create death record' });
  }
};