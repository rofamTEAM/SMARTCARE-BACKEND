import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const paginate = (page: any, limit: any) => ({ skip: (Number(page) - 1) * Number(limit), take: Number(limit) });

export const getIncome = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, fromDate, toDate } = req.query;
    const where: any = {};
    if (search) where.name = { contains: String(search), mode: 'insensitive' };
    if (fromDate || toDate) where.date = { ...(fromDate && { gte: new Date(String(fromDate)) }), ...(toDate && { lte: new Date(String(toDate)) }) };
    const [income, total] = await Promise.all([
      prisma.income.findMany({ where, ...paginate(page, limit), orderBy: { date: 'desc' } }),
      prisma.income.count({ where })
    ]);
    res.json({ success: true, data: { income, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createIncome = async (req: Request, res: Response): Promise<void> => {
  try {
    const income = await prisma.income.create({ data: { ...req.body, date: req.body.date ? new Date(req.body.date) : new Date() } });
    res.status(201).json({ success: true, message: 'Income created', data: { income } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getIncomeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const income = await prisma.income.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!income) { res.status(404).json({ success: false, message: 'Income not found' }); return; }
    res.json({ success: true, data: { income } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateIncome = async (req: Request, res: Response): Promise<void> => {
  try {
    const income = await prisma.income.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { income } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteIncome = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.income.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Income deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getIncomeHeads = async (req: Request, res: Response): Promise<void> => {
  try {
    const heads = await (prisma as any).income_head.findMany({ orderBy: { income_category: 'asc' } });
    res.json({ success: true, data: { incomeHeads: heads } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getExpenses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, fromDate, toDate } = req.query;
    const where: any = {};
    if (search) where.name = { contains: String(search), mode: 'insensitive' };
    if (fromDate || toDate) where.date = { ...(fromDate && { gte: new Date(String(fromDate)) }), ...(toDate && { lte: new Date(String(toDate)) }) };
    const [expenses, total] = await Promise.all([
      prisma.expenses.findMany({ where, ...paginate(page, limit), orderBy: { date: 'desc' } }),
      prisma.expenses.count({ where })
    ]);
    res.json({ success: true, data: { expenses, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const expense = await prisma.expenses.create({ data: { ...req.body, date: req.body.date ? new Date(req.body.date) : new Date() } });
    res.status(201).json({ success: true, message: 'Expense created', data: { expense } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getExpenseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const expense = await prisma.expenses.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!expense) { res.status(404).json({ success: false, message: 'Expense not found' }); return; }
    res.json({ success: true, data: { expense } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    const expense = await prisma.expenses.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { expense } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteExpense = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.expenses.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getExpenseHeads = async (req: Request, res: Response): Promise<void> => {
  try {
    const heads = await (prisma as any).expense_head.findMany({ orderBy: { exp_category: 'asc' } });
    res.json({ success: true, data: { expenseHeads: heads } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};
