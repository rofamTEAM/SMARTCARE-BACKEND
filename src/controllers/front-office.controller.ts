import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getVisitors = async (req: Request, res: Response) => {
  try {
    const visitors = await (prisma as any).visitors_book.findMany();
    res.json({ success: true, data: visitors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch visitors' });
  }
};

export const addVisitor = async (req: Request, res: Response) => {
  try {
    const visitor = await (prisma as any).visitors_book.create({ data: req.body });
    res.json({ success: true, data: visitor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add visitor' });
  }
};

export const getCalls = async (req: Request, res: Response) => {
  try {
    const calls = await (prisma as any).general_calls.findMany();
    res.json({ success: true, data: calls });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch calls' });
  }
};

export const logCall = async (req: Request, res: Response) => {
  try {
    const call = await (prisma as any).general_calls.create({ data: req.body });
    res.json({ success: true, data: call });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to log call' });
  }
};

export const getComplaints = async (req: Request, res: Response) => {
  try {
    const complaints = await prisma.complaint.findMany();
    res.json({ success: true, data: complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch complaints' });
  }
};

export const createComplaint = async (req: Request, res: Response) => {
  try {
    const complaint = await prisma.complaint.create({ data: req.body });
    res.json({ success: true, data: complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create complaint' });
  }
};

export const getEnquiries = async (req: Request, res: Response) => {
  try {
    const enquiries = await prisma.enquiry.findMany();
    res.json({ success: true, data: enquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch enquiries' });
  }
};

export const createEnquiry = async (req: Request, res: Response) => {
  try {
    const enquiry = await prisma.enquiry.create({ data: req.body });
    res.json({ success: true, data: enquiry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create enquiry' });
  }
};