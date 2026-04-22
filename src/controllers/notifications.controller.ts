import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class NotificationsController {
  async getAll(req: Request, res: Response) {
    try {
      const notifications = await prisma.send_notification.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: notifications });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch notifications' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const notification = await prisma.send_notification.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!notification) {
        return res.status(404).json({ success: false, error: 'Notification not found' });
      }
      
      res.json({ success: true, data: notification });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch notification' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const notification = await prisma.send_notification.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: notification });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create notification' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const notification = await prisma.send_notification.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: notification });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update notification' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.send_notification.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Notification deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete notification' });
    }
  }

  async markAsRead(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      
      await prisma.read_notification.create({
        data: {
          student_id: userId,
          notification_id: parseInt(id),
          is_active: 'YES',
          date: new Date()
        }
      });
      
      res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to mark notification as read' });
    }
  }

  async getUserNotifications(req: Request, res: Response) {
    try {
      const { userId } = req.params;
      const notifications = await prisma.send_notification.findMany({
        where: {
          is_active: 'YES'
        },
        orderBy: { created_at: 'desc' }
      });
      
      res.json({ success: true, data: notifications });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch user notifications' });
    }
  }
}