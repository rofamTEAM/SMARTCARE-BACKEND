import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getBillingStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [invoices, revenue, pending] = await Promise.all([
      (prisma as any).billing?.count?.().catch(() => 0) || 0,
      (prisma as any).billing?.aggregate?.({ _sum: { amount: true } }).catch(() => ({ _sum: { amount: 0 } })) || { _sum: { amount: 0 } },
      (prisma as any).billing?.count?.({ where: { status: 'pending' } }).catch(() => 0) || 0
    ]);
    res.json({ success: true, data: { invoices, revenue: revenue._sum?.amount || 0, pending } });
  } catch (error: any) {
    res.json({ success: true, data: { invoices: 0, revenue: 0, pending: 0 } });
  }
};

export const getAllBills = async (req: Request, res: Response): Promise<void> => {
  try {
    const [opdBills, ipdBills, pharmacyBills] = await Promise.all([
      prisma.opd_billing.findMany({ orderBy: { date: 'desc' } }),
      prisma.ipd_billing.findMany({ orderBy: { date: 'desc' } }),
      prisma.pharmacy_bill_basic.findMany({ orderBy: { created_at: 'desc' } })
    ]);
    res.json({ success: true, data: { opdBills, ipdBills, pharmacyBills } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch bills' });
  }
};

export const getOpdBills = async (req: Request, res: Response): Promise<void> => {
  try {
    const bills = await prisma.opd_billing.findMany({ orderBy: { date: 'desc' } });
    res.json({ success: true, data: { bills } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch OPD bills' });
  }
};

export const getIpdBills = async (req: Request, res: Response): Promise<void> => {
  try {
    const bills = await prisma.ipd_billing.findMany({ orderBy: { date: 'desc' } });
    res.json({ success: true, data: { bills } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch IPD bills' });
  }
};

export const getPharmacyBills = async (req: Request, res: Response): Promise<void> => {
  try {
    const bills = await prisma.pharmacy_bill_basic.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data: { bills } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch pharmacy bills' });
  }
};

export const createOpdBill = async (req: Request, res: Response): Promise<void> => {
  try {
    const bill = await prisma.opd_billing.create({ data: { ...req.body, date: new Date(req.body.date) } });
    res.status(201).json({ success: true, message: 'OPD bill created successfully', data: { bill } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create OPD bill', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const createIpdBill = async (req: Request, res: Response): Promise<void> => {
  try {
    const bill = await prisma.ipd_billing.create({ data: { ...req.body, date: new Date(req.body.date) } });
    res.status(201).json({ success: true, message: 'IPD bill created successfully', data: { bill } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create IPD bill', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const recordPayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const payment = await prisma.payment.create({
      data: { ...req.body, date: new Date(req.body.date) }
    });
    res.status(201).json({ success: true, message: 'Payment recorded successfully', data: { payment } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to record payment', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
