import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getVehicles = async (req: Request, res: Response) => {
  try {
    const vehicles = await prisma.vehicles.findMany();
    res.json({ success: true, data: vehicles });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch vehicles' });
  }
};

export const createVehicle = async (req: Request, res: Response) => {
  try {
    const vehicle = await prisma.vehicles.create({ data: req.body });
    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create vehicle' });
  }
};

export const getCalls = async (req: Request, res: Response) => {
  try {
    const calls = await prisma.ambulanceCall.findMany();
    res.json({ success: true, data: calls });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch calls' });
  }
};

export const createCall = async (req: Request, res: Response) => {
  try {
    const call = await prisma.ambulanceCall.create({
      data: { ...req.body, generatedBy: req.user.id }
    });
    res.json({ success: true, data: call });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create call' });
  }
};