import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class VehiclesController {
  async getAll(req: Request, res: Response) {
    try {
      const vehicles = await prisma.vehicles.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: vehicles });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch vehicles' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const vehicle = await prisma.vehicles.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!vehicle) {
        return res.status(404).json({ success: false, error: 'Vehicle not found' });
      }
      
      res.json({ success: true, data: vehicle });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch vehicle' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const vehicle = await prisma.vehicles.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: vehicle });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create vehicle' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const vehicle = await prisma.vehicles.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: vehicle });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update vehicle' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.vehicles.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Vehicle deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete vehicle' });
    }
  }

  async getAvailable(req: Request, res: Response) {
    try {
      const vehicles = await prisma.vehicles.findMany({
        where: {
          // Add logic to check availability based on ambulance_call bookings
        },
        orderBy: { vehicle_no: 'asc' }
      });
      res.json({ success: true, data: vehicles });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch available vehicles' });
    }
  }
}