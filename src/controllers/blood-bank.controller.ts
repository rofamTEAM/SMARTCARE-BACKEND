import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getBloodBankStatus = async (req: Request, res: Response) => {
  try {
    const status = await prisma.bloodBankStatus.findMany();
    res.json({ success: true, data: status });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood bank status' });
  }
};

export const getDonors = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const donors = await prisma.bloodDonor.findMany({
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    });
    res.json({ success: true, data: donors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch donors' });
  }
};

export const createDonor = async (req: Request, res: Response) => {
  try {
    const donor = await prisma.bloodDonor.create({ data: req.body });
    res.json({ success: true, data: donor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create donor' });
  }
};

export const getBloodIssues = async (req: Request, res: Response) => {
  try {
    const issues = await prisma.bloodIssue.findMany();
    res.json({ success: true, data: issues });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood issues' });
  }
};

export const issueBlood = async (req: Request, res: Response) => {
  try {
    const issue = await prisma.bloodIssue.create({
      data: { ...req.body, generatedBy: req.user.id }
    });
    res.json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to issue blood' });
  }
};