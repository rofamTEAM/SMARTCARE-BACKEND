import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EventsController {
  async getAll(req: Request, res: Response) {
    try {
      const events = await prisma.events.findMany({
        orderBy: { start_date: 'desc' }
      });
      res.json({ success: true, data: events });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch events' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const event = await prisma.events.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!event) {
        return res.status(404).json({ success: false, error: 'Event not found' });
      }
      
      res.json({ success: true, data: event });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch event' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const event = await prisma.events.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: event });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create event' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const event = await prisma.events.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: event });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update event' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.events.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete event' });
    }
  }

  async getCalendarEvents(req: Request, res: Response) {
    try {
      const { month, year } = req.params;
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0);
      
      const events = await prisma.events.findMany({
        where: {
          start_date: {
            gte: startDate,
            lte: endDate
          }
        },
        orderBy: { start_date: 'asc' }
      });
      
      res.json({ success: true, data: events });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch calendar events' });
    }
  }
}