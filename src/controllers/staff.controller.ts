import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { mapCamelToSnakeKeys } from '../utils/fieldMapper';

const prisma = new PrismaClient();

export const getAllStaff = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findMany();
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch staff' });
  }
};

export const getStaffById = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findUnique({ where: { id: Number(req.params.id) } });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch staff' });
  }
};

export const createStaff = async (req: Request, res: Response) => {
  try {
    // Validate required fields
    const { name, email, contact_no, department, designation, date_of_joining, employee_id } = req.body;

    if (!name || !email || !contact_no || !department || !designation) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, email, contact_no, department, designation'
      });
    }

    // Generate employee_id if not provided
    const finalData = {
      ...req.body,
      employee_id: employee_id || `EMP-${Date.now()}`,
      date_of_joining: date_of_joining || new Date().toISOString().split('T')[0],
      // Provide default values for optional fields if not provided
      qualification: req.body.qualification || null,
      work_exp: req.body.work_exp || null,
      specialization: req.body.specialization || null
    };

    const mappedData = mapCamelToSnakeKeys(finalData);
    const staff = await prisma.staff.create({ data: mappedData as any });

    res.status(201).json({ success: true, data: staff, message: 'Staff created successfully' });
  } catch (error) {
    console.error('Create staff error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to create staff';
    res.status(500).json({
      success: false,
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? errorMessage : undefined
    });
  }
};

export const updateStaff = async (req: Request, res: Response) => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const staff = await prisma.staff.update({ where: { id: Number(req.params.id) }, data: mappedData });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update staff' });
  }
};

export const deleteStaff = async (req: Request, res: Response) => {
  try {
    await prisma.staff.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true, message: 'Staff deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete staff' });
  }
};

export const getStaffProfile = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findUnique({ where: { id: Number(req.params.id) } });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

export const getStaffDocuments = async (req: Request, res: Response) => {
  try {
    const docs = await prisma.staff_timeline.findMany({ where: { staff_id: Number(req.params.id) } });
    res.json({ success: true, data: docs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch documents' });
  }
};

export const addStaffDocument = async (req: Request, res: Response) => {
  try {
    const mappedData = mapCamelToSnakeKeys({ ...req.body, staff_id: Number(req.params.id) });
    const doc = await prisma.staff_timeline.create({ data: mappedData as any });
    res.json({ success: true, data: doc });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to add document' });
  }
};

export const deleteStaffDocument = async (req: Request, res: Response) => {
  try {
    await prisma.staff_timeline.delete({ where: { id: Number(req.params.docId) } });
    res.json({ success: true, message: 'Document deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete document' });
  }
};

export const disableStaff = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.update({ where: { id: Number(req.params.id) }, data: { is_active: 0 } });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to disable staff' });
  }
};

export const enableStaff = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.update({ where: { id: Number(req.params.id) }, data: { is_active: 1 } });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to enable staff' });
  }
};

export const getDisabledStaff = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findMany({ where: { is_active: 0 } });
    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch disabled staff' });
  }
};

export const getAttendanceList = async (req: Request, res: Response) => {
  try {
    const list = await prisma.staff_attendance.findMany();
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch attendance' });
  }
};

export const submitAttendance = async (req: Request, res: Response) => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const record = await prisma.staff_attendance.create({ data: mappedData as any });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit attendance' });
  }
};

export const updateAttendance = async (req: Request, res: Response) => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const record = await prisma.staff_attendance.update({ where: { id: Number(req.params.id) }, data: mappedData });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update attendance' });
  }
};

export const getPayrollList = async (req: Request, res: Response) => {
  try {
    const list = await prisma.staff_payroll.findMany();
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payroll' });
  }
};

export const generatePayroll = async (req: Request, res: Response) => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const record = await prisma.staff_payroll.create({ data: mappedData as any });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate payroll' });
  }
};

export const payPayroll = async (req: Request, res: Response) => {
  try {
    const record = await prisma.staff_payroll.update({ where: { id: Number(req.params.id) }, data: { is_active: 'yes' } as any });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to pay payroll' });
  }
};

export const getPayslip = async (req: Request, res: Response) => {
  try {
    const record = await prisma.staff_payroll.findUnique({ where: { id: Number(req.params.id) } });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch payslip' });
  }
};

export const revertPayroll = async (req: Request, res: Response) => {
  try {
    const record = await prisma.staff_payroll.update({ where: { id: Number(req.params.id) }, data: { is_active: 'no' } as any });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to revert payroll' });
  }
};

export const getLeavesList = async (req: Request, res: Response) => {
  try {
    const list = await prisma.staff_leave_request.findMany();
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch leaves' });
  }
};

export const applyLeave = async (req: Request, res: Response) => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const record = await prisma.staff_leave_request.create({ data: mappedData as any });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to apply leave' });
  }
};

export const approveLeave = async (req: Request, res: Response) => {
  try {
    const record = await prisma.staff_leave_request.update({ where: { id: Number(req.params.id) }, data: { status: 'approved' } });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to approve leave' });
  }
};

export const disapproveLeave = async (req: Request, res: Response) => {
  try {
    const record = await prisma.staff_leave_request.update({ where: { id: Number(req.params.id) }, data: { status: 'disapproved' } });
    res.json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to disapprove leave' });
  }
};
