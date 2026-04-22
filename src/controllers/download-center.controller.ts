import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDownloads = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.findMany({
      where: { type: 'download' },
      orderBy: { created_at: 'desc' }
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch downloads' });
  }
};

export const getDownloadById = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.findFirst({
      where: { id: parseInt(req.params.id), type: 'download' }
    });
    if (!data) { res.status(404).json({ success: false, message: 'Download not found' }); return; }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch download' });
  }
};

export const createDownload = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.create({
      data: { ...req.body, type: 'download', date: new Date(req.body.date), created_by: req.user?.id || 1 }
    });
    res.status(201).json({ success: true, message: 'Download created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create download', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateDownload = async (req: Request, res: Response) => {
  try {
    const data = await prisma.contents.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Download updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update download' });
  }
};

export const deleteDownload = async (req: Request, res: Response) => {
  try {
    await prisma.contents.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Download deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete download' });
  }
};
