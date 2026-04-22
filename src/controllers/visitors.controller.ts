import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class VisitorsController {
  async getAll(req: Request, res: Response) {
    try {
      const visitors = await prisma.visitors_book.findMany({
        orderBy: { date: 'desc' }
      });
      res.json({ success: true, data: visitors });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch visitors' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const visitor = await prisma.visitors_book.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!visitor) {
        return res.status(404).json({ success: false, error: 'Visitor not found' });
      }
      
      res.json({ success: true, data: visitor });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch visitor' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const visitor = await prisma.visitors_book.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: visitor });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create visitor entry' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const visitor = await prisma.visitors_book.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: visitor });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update visitor' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.visitors_book.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Visitor entry deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete visitor entry' });
    }
  }

  async checkout(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { out_time } = req.body;
      
      const visitor = await prisma.visitors_book.update({
        where: { id: parseInt(id) },
        data: { out_time }
      });
      
      res.json({ success: true, data: visitor, message: 'Visitor checked out successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to checkout visitor' });
    }
  }
}