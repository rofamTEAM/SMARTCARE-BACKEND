import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getItems = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, categoryId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where: any = {};
    if (search) where.name = { contains: String(search), mode: 'insensitive' };
    if (categoryId) where.itemCategoryId = parseInt(String(categoryId));
    const [items, total] = await Promise.all([
      prisma.item.findMany({ where, skip, take: Number(limit), orderBy: { name: 'asc' } }),
      prisma.item.count({ where })
    ]);
    res.json({ success: true, data: { items, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getItemById = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await prisma.item.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!item) { res.status(404).json({ success: false, message: 'Item not found' }); return; }
    res.json({ success: true, data: { item } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await prisma.item.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Item created', data: { item } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await prisma.item.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { item } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteItem = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.item.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Item deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const { itemId, storeId } = req.query;
    const where: any = {};
    if (itemId) where.item_id = parseInt(String(itemId));
    if (storeId) where.store_id = parseInt(String(storeId));
    const stock = await (prisma as any).item_stock.findMany({ where, orderBy: { created_at: 'desc' } });
    res.json({ success: true, data: { stock } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const addStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const stock = await (prisma as any).item_stock.create({ data: { ...req.body, date: req.body.date ? new Date(req.body.date) : new Date() } });
    res.status(201).json({ success: true, message: 'Stock added', data: { stock } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getSuppliers = async (req: Request, res: Response): Promise<void> => {
  try {
    const suppliers = await (prisma as any).item_supplier.findMany({ orderBy: { item_supplier: 'asc' } });
    res.json({ success: true, data: { suppliers } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const createSupplier = async (req: Request, res: Response): Promise<void> => {
  try {
    const supplier = await (prisma as any).item_supplier.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Supplier created', data: { supplier } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const updateSupplier = async (req: Request, res: Response): Promise<void> => {
  try {
    const supplier = await (prisma as any).item_supplier.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: { supplier } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const deleteSupplier = async (req: Request, res: Response): Promise<void> => {
  try {
    await (prisma as any).item_supplier.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'Supplier deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const getIssues = async (req: Request, res: Response): Promise<void> => {
  try {
    const { storeId, returned } = req.query;
    const where: any = {};
    if (storeId) where.store_id = parseInt(String(storeId));
    if (returned !== undefined) where.is_returned = returned === 'true' ? 1 : 0;
    const issues = await (prisma as any).item_issue.findMany({ where, orderBy: { issue_date: 'desc' } });
    res.json({ success: true, data: { issues } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const issueItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const issue = await (prisma as any).item_issue.create({ data: { ...req.body, issue_date: req.body.issueDate ? new Date(req.body.issueDate) : new Date(), is_returned: 0 } });
    res.status(201).json({ success: true, message: 'Item issued', data: { issue } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};

export const returnItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const issue = await (prisma as any).item_issue.update({ where: { id: parseInt(req.params.id) }, data: { is_returned: 1, return_date: new Date() } });
    res.json({ success: true, message: 'Item returned', data: { issue } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
};
