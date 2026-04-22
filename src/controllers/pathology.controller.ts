import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getPathologyStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [tests, pending, completed] = await Promise.all([
      (prisma as any).pathology_tests?.count?.().catch(() => 0) || 0,
      (prisma as any).pathology_tests?.count?.({ where: { status: 'pending' } }).catch(() => 0) || 0,
      (prisma as any).pathology_tests?.count?.({ where: { status: 'completed' } }).catch(() => 0) || 0
    ]);
    res.json({ success: true, data: { tests, pending, completed } });
  } catch (error: any) {
    res.json({ success: true, data: { tests: 0, pending: 0, completed: 0 } });
  }
};

export const getAllTests = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, categoryId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (search) where.test_name = { contains: String(search), mode: 'insensitive' };
    if (categoryId) where.pathology_category_id = parseInt(String(categoryId));
    const [tests, total] = await Promise.all([
      prisma.pathology.findMany({ where, skip, take: Number(limit), orderBy: { test_name: 'asc' } }),
      prisma.pathology.count({ where })
    ]);
    res.json({ success: true, data: { tests, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getTestById = async (req: Request, res: Response): Promise<void> => {
  try {
    const test = await prisma.pathology.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!test) { res.status(404).json({ success: false, message: 'Test not found' }); return; }
    res.json({ success: true, data: { test } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const test = await prisma.pathology.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Test created', data: { test } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const test = await prisma.pathology.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { test } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteTest = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.pathology.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Test deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await (prisma as any).pathology_category.findMany({ orderBy: { name: 'asc' } });
    res.json({ success: true, data: { categories } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await (prisma as any).pathology_category.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Category created', data: { category } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await (prisma as any).pathology_category.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { category } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    await (prisma as any).pathology_category.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Category deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getAllReports = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, patientId, fromDate, toDate } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (patientId) where.patient_id = parseInt(String(patientId));
    if (fromDate || toDate) where.report_date = { ...(fromDate && { gte: new Date(String(fromDate)) }), ...(toDate && { lte: new Date(String(toDate)) }) };
    const [reports, total] = await Promise.all([
      (prisma as any).pathology_report.findMany({ where, skip, take: Number(limit), orderBy: { report_date: 'desc' } }),
      (prisma as any).pathology_report.count({ where })
    ]);
    res.json({ success: true, data: { reports, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getReportById = async (req: Request, res: Response): Promise<void> => {
  try {
    const report = await (prisma as any).pathology_report.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!report) { res.status(404).json({ success: false, message: 'Report not found' }); return; }
    res.json({ success: true, data: { report } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const report = await (prisma as any).pathology_report.create({ data: { ...req.body, report_date: req.body.reportDate ? new Date(req.body.reportDate) : new Date() } });
    res.status(201).json({ success: true, message: 'Report created', data: { report } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const report = await (prisma as any).pathology_report.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { report } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getPatientReports = async (req: Request, res: Response): Promise<void> => {
  try {
    const reports = await (prisma as any).pathology_report.findMany({ where: { patient_id: parseInt(req.params.patientId) }, orderBy: { report_date: 'desc' } });
    res.json({ success: true, data: { reports } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};
