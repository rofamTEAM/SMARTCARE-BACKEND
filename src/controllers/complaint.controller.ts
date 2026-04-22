import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ComplaintController {
  async getAll(req: Request, res: Response) {
    try {
      const complaints = await prisma.complaint.findMany({
        orderBy: { date: 'desc' }
      });
      res.json({ success: true, data: complaints });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch complaints' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const complaint = await prisma.complaint.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!complaint) {
        return res.status(404).json({ success: false, error: 'Complaint not found' });
      }
      
      res.json({ success: true, data: complaint });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch complaint' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const data = {
        ...req.body,
        date: req.body.date ? new Date(req.body.date) : new Date()
      };
      
      const complaint = await prisma.complaint.create({ data });
      res.status(201).json({ success: true, data: complaint, message: 'Complaint created successfully' });
    } catch (error) {
      console.error('Create complaint error:', error);
      res.status(500).json({ success: false, error: 'Failed to create complaint', message: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = {
        ...req.body,
        date: req.body.date ? new Date(req.body.date) : undefined
      };
      
      const complaint = await prisma.complaint.update({
        where: { id: parseInt(id) },
        data
      });
      res.json({ success: true, data: complaint, message: 'Complaint updated successfully' });
    } catch (error) {
      console.error('Update complaint error:', error);
      res.status(500).json({ success: false, error: 'Failed to update complaint', message: error instanceof Error ? error.message : 'Unknown error' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.complaint.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Complaint deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete complaint' });
    }
  }

  async getTypes(req: Request, res: Response) {
    try {
      const types = await prisma.complaint_type.findMany();
      res.json({ success: true, data: types });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch complaint types' });
    }
  }
}