import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getBloodBankStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [units, target, available] = await Promise.all([
      (prisma as any).blood_bank?.aggregate?.({ _sum: { units: true } }).catch(() => ({ _sum: { units: 0 } })) || { _sum: { units: 0 } },
      Promise.resolve(100),
      (prisma as any).blood_bank?.count?.({ where: { status: 'available' } }).catch(() => 0) || 0
    ]);
    res.json({ success: true, data: { units: units._sum?.units || 0, target, available } });
  } catch (error: any) {
    res.json({ success: true, data: { units: 0, target: 100, available: 0 } });
  }
};

export const getBloodBankStatus = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).blood_bank_status.findMany();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood bank status' });
  }
};

// Donors
export const getDonors = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const donors = await (prisma as any).blood_donor.findMany({
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { created_at: 'desc' }
    });
    res.json({ success: true, data: donors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch donors' });
  }
};

export const getDonorById = async (req: Request, res: Response) => {
  try {
    const donor = await (prisma as any).blood_donor.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!donor) { res.status(404).json({ success: false, message: 'Donor not found' }); return; }
    res.json({ success: true, data: donor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch donor' });
  }
};

export const createDonor = async (req: Request, res: Response) => {
  try {
    const donor = await (prisma as any).blood_donor.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Donor created successfully', data: donor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create donor', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateDonor = async (req: Request, res: Response) => {
  try {
    const donor = await (prisma as any).blood_donor.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Donor updated successfully', data: donor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update donor' });
  }
};

export const deleteDonor = async (req: Request, res: Response) => {
  try {
    await (prisma as any).blood_donor.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Donor deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete donor' });
  }
};

// Donor Cycles
export const getDonorCycles = async (req: Request, res: Response) => {
  try {
    const where = req.params.donorId ? { blood_donor_id: parseInt(req.params.donorId) } : {};
    const data = await (prisma as any).blood_donor_cycle.findMany({ where, orderBy: { donate_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch donor cycles' });
  }
};

export const createDonorCycle = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).blood_donor_cycle.create({
      data: { ...req.body, donate_date: new Date(req.body.donateDate) }
    });
    res.status(201).json({ success: true, message: 'Donor cycle created successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create donor cycle', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateDonorCycle = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).blood_donor_cycle.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Donor cycle updated successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update donor cycle' });
  }
};

export const deleteDonorCycle = async (req: Request, res: Response) => {
  try {
    await (prisma as any).blood_donor_cycle.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Donor cycle deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete donor cycle' });
  }
};

// Blood Issues
export const getBloodIssues = async (req: Request, res: Response) => {
  try {
    const issues = await (prisma as any).blood_issue.findMany({ orderBy: { date_of_issue: 'desc' } });
    res.json({ success: true, data: issues });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood issues' });
  }
};

export const getBloodIssueById = async (req: Request, res: Response) => {
  try {
    const issue = await (prisma as any).blood_issue.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!issue) { res.status(404).json({ success: false, message: 'Blood issue not found' }); return; }
    res.json({ success: true, data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood issue' });
  }
};

export const issueBlood = async (req: Request, res: Response) => {
  try {
    const issue = await (prisma as any).blood_issue.create({
      data: { ...req.body, date_of_issue: req.body.dateOfIssue ? new Date(req.body.dateOfIssue) : new Date(), generated_by: parseInt(req.body.generatedBy) || req.user?.id || 1 }
    });
    res.status(201).json({ success: true, message: 'Blood issued successfully', data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to issue blood', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateBloodIssue = async (req: Request, res: Response) => {
  try {
    const issue = await (prisma as any).blood_issue.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, message: 'Blood issue updated successfully', data: issue });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update blood issue' });
  }
};

export const deleteBloodIssue = async (req: Request, res: Response) => {
  try {
    await (prisma as any).blood_issue.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Blood issue deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete blood issue' });
  }
};
