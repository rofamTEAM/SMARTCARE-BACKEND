import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class GynaController {
  async getAll(req: Request, res: Response) {
    try {
      const records = await prisma.gyna.findMany({
        orderBy: { created_at: 'desc' }
      });
      res.json({ success: true, data: records });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch gynecology records' });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const record = await prisma.gyna.findUnique({
        where: { id: parseInt(id) }
      });
      
      if (!record) {
        return res.status(404).json({ success: false, error: 'Gynecology record not found' });
      }
      
      res.json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch gynecology record' });
    }
  }

  async create(req: Request, res: Response) {
    try {
      const record = await prisma.gyna.create({
        data: req.body
      });
      res.status(201).json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create gynecology record' });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const record = await prisma.gyna.update({
        where: { id: parseInt(id) },
        data: req.body
      });
      res.json({ success: true, data: record });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update gynecology record' });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await prisma.gyna.delete({
        where: { id: parseInt(id) }
      });
      res.json({ success: true, message: 'Gynecology record deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to delete gynecology record' });
    }
  }

  async getConsultantRegister(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const registers = await prisma.gyna_consultant_register.findMany({
        where: { patient_id: parseInt(id) },
        orderBy: { ins_date: 'desc' }
      });
      res.json({ success: true, data: registers });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch consultant registers' });
    }
  }
}