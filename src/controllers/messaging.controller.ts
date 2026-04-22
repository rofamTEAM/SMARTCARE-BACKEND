import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Notice Board (Contents model)
export const getNotices = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.findMany({ where: { type: 'notice' }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notices' });
  }
};

export const getNoticeById = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!data) { res.status(404).json({ success: false, message: 'Notice not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch notice' });
  }
};

export const createNotice = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.create({
      data: { ...req.body, type: 'notice', date: new Date(req.body.date), createdBy: req.user?.id || 1 }
    });
    res.status(201).json({ success: true, message: 'Notice created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create notice', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateNotice = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Notice updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update notice' });
  }
};

export const deleteNotice = async (req: Request, res: Response) => {
  try {
    await prisma.contents.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Notice deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete notice' });
  }
};

// Messages
export const getMessages = async (req: Request, res: Response) => {
  try {
    const data = await prisma.messages.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch messages' });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const data = await prisma.messages.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Message sent successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const deleteMessage = async (req: Request, res: Response) => {
  try {
    await prisma.messages.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete message' });
  }
};
