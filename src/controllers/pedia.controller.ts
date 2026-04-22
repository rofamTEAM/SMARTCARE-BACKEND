import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PediaController {
  async getAll(req: Request, res: Response) {
    try {
      const records = await prisma.pedia.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: records });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch pediatric records' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const record = await prisma.pedia.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!record) {
        return res.status(404).json({ success: false, error: 'Pediatric record not found' });
      }
      
      res.json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch pediatric record' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const record = await prisma.pedia.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create pediatric record' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const record = await prisma.pedia.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update pediatric record' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.pedia.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Pediatric record deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete pediatric record' });
    }
  }
}