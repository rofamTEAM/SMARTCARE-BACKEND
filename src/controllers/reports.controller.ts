import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const dateFilter = (from?: string, to?: string) => {
  if (!from && !to) return undefined;
  return {
    ...(from && { gte: new Date(from) }),
    ...(to && { lte: new Date(to) })
  };
};

export const transactionReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await prisma.payment.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch transaction report' });
  }
};

export const appointmentReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await prisma.appointment.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch appointment report' });
  }
};

export const opdReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { appointment_date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).opd_details.findMany({ where, orderBy: { appointment_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch OPD report' });
  }
};

export const ipdReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).ipd_details.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch IPD report' });
  }
};

export const dischargedPatientReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where: any = { discharged: 'yes' };
    if (from || to) where.discharged_date = dateFilter(from, to);
    const data = await (prisma as any).ipd_details.findMany({ where, orderBy: { discharged_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch discharged patient report' });
  }
};

export const pharmacyBillReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).pharmacy_bill_basic.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch pharmacy bill report' });
  }
};

export const expiryMedicineReport = async (req: Request, res: Response) => {
  try {
    const { before } = req.query as Record<string, string>;
    const expiryBefore = before ? new Date(before) : new Date();
    const data = await (prisma as any).medicine_batch_details.findMany({
      where: { expiry_date_format: { lte: expiryBefore } },
      orderBy: { expiry_date_format: 'asc' }
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch expiry medicine report' });
  }
};

export const pathologyPatientReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { reporting_date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).pathology_report.findMany({ where, orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch pathology report' });
  }
};

export const radiologyPatientReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { reporting_date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).radiology_report.findMany({ where, orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch radiology report' });
  }
};

export const otReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).operation_theatre.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch OT report' });
  }
};

export const bloodIssueReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date_of_issue: dateFilter(from, to)! } : {};
    const data = await (prisma as any).blood_issue.findMany({ where, orderBy: { date_of_issue: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood issue report' });
  }
};

export const bloodDonorReport = async (req: Request, res: Response) => {
  try {
    const { bloodGroup } = req.query as Record<string, string>;
    const where = bloodGroup ? { blood_group: bloodGroup } : {};
    const data = await (prisma as any).blood_donor.findMany({ where, orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch blood donor report' });
  }
};

export const tpaReport = async (req: Request, res: Response) => {
  try {
    const data = await prisma.organisation.findMany({ orderBy: { id: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch TPA report' });
  }
};

export const incomeReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await prisma.income.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch income report' });
  }
};

export const incomeGroupReport = async (req: Request, res: Response) => {
  try {
    const data = await prisma.income.groupBy({
      by: ['inc_head_id'],
      _sum: { amount: true },
      _count: { id: true }
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch income group report' });
  }
};

export const expenseReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await prisma.expenses.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch expense report' });
  }
};

export const expenseGroupReport = async (req: Request, res: Response) => {
  try {
    const data = await prisma.expenses.groupBy({
      by: ['exp_head_id'],
      _sum: { amount: true },
      _count: { id: true }
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch expense group report' });
  }
};

export const ambulanceReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).ambulance_call.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch ambulance report' });
  }
};

export const birthReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { birth_date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).birth_report.findMany({ where, orderBy: { birth_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch birth report' });
  }
};

export const deathReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { death_date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).death_report.findMany({ where, orderBy: { death_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch death report' });
  }
};

export const payrollMonthReport = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).staff_payroll.groupBy({
      by: ['month'],
      _sum: { basic_salary: true },
      _count: { id: true }
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payroll month report' });
  }
};

export const payrollReport = async (req: Request, res: Response) => {
  try {
    const { month } = req.query as Record<string, string>;
    const where = month ? { month } : {};
    const data = await (prisma as any).staff_payroll.findMany({ where, orderBy: { id: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payroll report' });
  }
};

export const staffAttendanceReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).staff_attendance.findMany({ where, orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch staff attendance report' });
  }
};

export const userLogReport = async (req: Request, res: Response) => {
  try {
    const data = await prisma.userlog.findMany();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user log report' });
  }
};

export const patientCredentialReport = async (req: Request, res: Response) => {
  try {
    const data = await prisma.patients.findMany({
      select: { id: true, patient_name: true, email: true, mobileno: true, app_key: true },
      orderBy: { created_at: 'desc' }
    });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch patient credential report' });
  }
};

export const inventoryStockReport = async (req: Request, res: Response) => {
  try {
    const data = await (prisma as any).item_stock.findMany({ orderBy: { date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch inventory stock report' });
  }
};

export const inventoryItemReport = async (req: Request, res: Response) => {
  try {
    const data = await prisma.item.findMany({ orderBy: { created_at: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch inventory item report' });
  }
};

export const inventoryIssueReport = async (req: Request, res: Response) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where = dateFilter(from, to) ? { issue_date: dateFilter(from, to)! } : {};
    const data = await (prisma as any).item_issue.findMany({ where, orderBy: { issue_date: 'desc' } });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch inventory issue report' });
  }
};
