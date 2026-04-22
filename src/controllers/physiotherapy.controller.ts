import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PhysiotherapyController {
  async getAll(req: Request, res: Response) {
    try {
      const records = await (prisma as any).physiotherapy.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: records });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch physiotherapy records' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const record = await (prisma as any).physiotherapy.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!record) {
        return res.status(404).json({ success: false, error: 'Physiotherapy record not found' });
      }
      
      res.json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch physiotherapy record' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const record = await (prisma as any).physiotherapy.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create physiotherapy record' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const record = await (prisma as any).physiotherapy.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update physiotherapy record' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await (prisma as any).physiotherapy.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Physiotherapy record deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete physiotherapy record' });
    }
  }
}