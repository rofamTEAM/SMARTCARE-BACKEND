import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getVehicles = async (req: Request, res: Response) => {
  try {
    const vehicles = await prisma.vehicles.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data: vehicles });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch vehicles' });
  }
};

export const getVehicleById = async (req: Request, res: Response) => {
  try {
    const vehicle = await prisma.vehicles.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!vehicle) { res.status(404).json({ success: false, message: 'Vehicle not found' }); return; }
    res.json({ success: true, data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch vehicle' });
  }
};

export const createVehicle = async (req: Request, res: Response) => {
  try {
    const vehicle = await prisma.vehicles.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Vehicle created successfully', data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create vehicle', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateVehicle = async (req: Request, res: Response) => {
  try {
    const vehicle = await prisma.vehicles.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Vehicle updated successfully', data: vehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update vehicle' });
  }
};

export const deleteVehicle = async (req: Request, res: Response) => {
  try {
    await prisma.vehicles.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Vehicle deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete vehicle' });
  }
};

export const getCalls = async (req: Request, res: Response) => {
  try {
    const calls = await (prisma as any).ambulance_call.findMany({ orderBy: { date: 'desc' } });
    res.json({ success: true, data: calls });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch calls' });
  }
};

export const getCallById = async (req: Request, res: Response) => {
  try {
    const call = await (prisma as any).ambulance_call.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!call) { res.status(404).json({ success: false, message: 'Call not found' }); return; }
    res.json({ success: true, data: call });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch call' });
  }
};

export const createCall = async (req: Request, res: Response) => {
  try {
    const call = await (prisma as any).ambulance_call.create({
      data: { ...req.body, date: new Date(req.body.date), generated_by: parseInt(req.body.generatedBy) || req.user?.id || 1 }
    });
    res.status(201).json({ success: true, message: 'Ambulance call created successfully', data: call });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create call', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateCall = async (req: Request, res: Response) => {
  try {
    const call = await (prisma as any).ambulance_call.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Call updated successfully', data: call });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update call' });
  }
};

export const deleteCall = async (req: Request, res: Response) => {
  try {
    await (prisma as any).ambulance_call.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Call deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete call' });
  }
};
