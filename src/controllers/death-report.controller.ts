import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class DeathReportController {
  async getAll(req: Request, res: Response) {
    try {
      const reports = await prisma.death_report.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: reports });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch death reports' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const report = await prisma.death_report.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!report) {
        return res.status(404).json({ success: false, error: 'Death report not found' });
      }
      
      res.json({ success: true, data: report });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch death report' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const report = await prisma.death_report.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: report });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create death report' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const report = await prisma.death_report.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: report });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update death report' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.death_report.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Death report deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete death report' });
    }
  }
}