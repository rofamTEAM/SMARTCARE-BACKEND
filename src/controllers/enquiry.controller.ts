import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EnquiryController {
  async getAll(req: Request, res: Response) {
    try {
      const enquiries = await prisma.enquiry.findMany({
        orderBy: { date: 'desc' }
      });
      res.json({ success: true, data: enquiries });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch enquiries' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const enquiry = await prisma.enquiry.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!enquiry) {
        return res.status(404).json({ success: false, error: 'Enquiry not found' });
      }
      
      res.json({ success: true, data: enquiry });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch enquiry' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const enquiry = await prisma.enquiry.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: enquiry });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create enquiry' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const enquiry = await prisma.enquiry.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: enquiry });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update enquiry' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.enquiry.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Enquiry deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete enquiry' });
    }
  }

  async getFollowUps(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const followUps = await prisma.follow_up.findMany({
        where: { enquiry_id: parseInt(id) },
        orderBy: { date: 'desc' }
      });
      res.json({ success: true, data: followUps });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch follow-ups' });
    }
  }

  async addFollowUp(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const followUp = await prisma.follow_up.create({
        data: {
          ...req.body,
          enquiry_id: parseInt(id)
        }
      });
      res.status(201).json({ success: true, data: followUp });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to add follow-up' });
    }
  }
}