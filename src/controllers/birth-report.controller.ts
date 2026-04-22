import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class BirthReportController {
  async getAll(req: Request, res: Response) {
    try {
      const reports = await prisma.birth_report.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: reports });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch birth reports' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const report = await prisma.birth_report.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!report) {
        return res.status(404).json({ success: false, error: 'Birth report not found' });
      }
      
      res.json({ success: true, data: report });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch birth report' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const data = {
        ...req.body,
        birth_date: req.body.birth_date ? new Date(req.body.birth_date) : new Date(),
        created_at: new Date()
      };
      
      const report = await prisma.birth_report.create({ data });
      res.status(201).json({ success: true, data: report, message: 'Birth report created successfully' });
    } catch (error) {
      console.error('Create birth report error:', error);
      res.status(500).json({ success: false, error: 'Failed to create birth report', message: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = {
        ...req.body,
        birth_date: req.body.birth_date ? new Date(req.body.birth_date) : undefined
      };
      
      const report = await prisma.birth_report.update({
        where: { id: parseInt(id) },
        data
      });
      res.json({ success: true, data: report, message: 'Birth report updated successfully' });
    } catch (error) {
      console.error('Update birth report error:', error);
      res.status(500).json({ success: false, error: 'Failed to update birth report', message: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.birth_report.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Birth report deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete birth report' });
    }
  }
}