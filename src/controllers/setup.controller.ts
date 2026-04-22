import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Charge Categories
export const getChargeCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.charge_categories.findMany();
    res.json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createChargeCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.charge_categories.create({ data: req.body });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateChargeCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.charge_categories.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteChargeCategory = async (req: Request, res: Response) => {
  try {
    await prisma.charge_categories.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Floors
export const getFloors = async (req: Request, res: Response) => {
  try {
    const floors = await prisma.floor.findMany();
    res.json({ success: true, data: floors });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createFloor = async (req: Request, res: Response) => {
  try {
    const floor = await prisma.floor.create({ data: req.body });
    res.json({ success: true, data: floor });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateFloor = async (req: Request, res: Response) => {
  try {
    const floor = await prisma.floor.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: floor });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteFloor = async (req: Request, res: Response) => {
  try {
    await prisma.floor.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Bed Groups
export const getBedGroups = async (req: Request, res: Response) => {
  try {
    const groups = await prisma.bed_group.findMany();
    res.json({ success: true, data: groups });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createBedGroup = async (req: Request, res: Response) => {
  try {
    const group = await prisma.bed_group.create({ data: req.body });
    res.json({ success: true, data: group });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateBedGroup = async (req: Request, res: Response) => {
  try {
    const group = await prisma.bed_group.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: group });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteBedGroup = async (req: Request, res: Response) => {
  try {
    await prisma.bed_group.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Bed Types
export const getBedTypes = async (req: Request, res: Response) => {
  try {
    const types = await prisma.bed_type.findMany();
    res.json({ success: true, data: types });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createBedType = async (req: Request, res: Response) => {
  try {
    const type = await prisma.bed_type.create({ data: req.body });
    res.json({ success: true, data: type });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateBedType = async (req: Request, res: Response) => {
  try {
    const type = await prisma.bed_type.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: type });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteBedType = async (req: Request, res: Response) => {
  try {
    await prisma.bed_type.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Complaint Types
export const getComplaintTypes = async (req: Request, res: Response) => {
  try {
    const types = await prisma.complaint_type.findMany();
    res.json({ success: true, data: types });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createComplaintType = async (req: Request, res: Response) => {
  try {
    const type = await prisma.complaint_type.create({ data: req.body });
    res.json({ success: true, data: type });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateComplaintType = async (req: Request, res: Response) => {
  try {
    const type = await prisma.complaint_type.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: type });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteComplaintType = async (req: Request, res: Response) => {
  try {
    await prisma.complaint_type.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Medicine Categories
export const getMedicineCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.medicine_category.findMany();
    res.json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createMedicineCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.medicine_category.create({ data: req.body });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateMedicineCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.medicine_category.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteMedicineCategory = async (req: Request, res: Response) => {
  try {
    await prisma.medicine_category.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Income Heads
export const getIncomeHeads = async (req: Request, res: Response) => {
  try {
    const heads = await prisma.income_head.findMany();
    res.json({ success: true, data: heads });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createIncomeHead = async (req: Request, res: Response) => {
  try {
    const head = await prisma.income_head.create({ data: req.body });
    res.json({ success: true, data: head });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateIncomeHead = async (req: Request, res: Response) => {
  try {
    const head = await prisma.income_head.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: head });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteIncomeHead = async (req: Request, res: Response) => {
  try {
    await prisma.income_head.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Expense Heads
export const getExpenseHeads = async (req: Request, res: Response) => {
  try {
    const heads = await prisma.expense_head.findMany();
    res.json({ success: true, data: heads });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createExpenseHead = async (req: Request, res: Response) => {
  try {
    const head = await prisma.expense_head.create({ data: req.body });
    res.json({ success: true, data: head });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateExpenseHead = async (req: Request, res: Response) => {
  try {
    const head = await prisma.expense_head.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: head });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteExpenseHead = async (req: Request, res: Response) => {
  try {
    await prisma.expense_head.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Leave Types
export const getLeaveTypes = async (req: Request, res: Response) => {
  try {
    const types = await prisma.leave_types.findMany();
    res.json({ success: true, data: types });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createLeaveType = async (req: Request, res: Response) => {
  try {
    const type = await prisma.leave_types.create({ data: req.body });
    res.json({ success: true, data: type });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateLeaveType = async (req: Request, res: Response) => {
  try {
    const type = await prisma.leave_types.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: type });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteLeaveType = async (req: Request, res: Response) => {
  try {
    await prisma.leave_types.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Item Categories
export const getItemCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.item_category.findMany();
    res.json({ success: true, data: categories });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createItemCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.item_category.create({ data: req.body });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateItemCategory = async (req: Request, res: Response) => {
  try {
    const category = await prisma.item_category.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: category });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteItemCategory = async (req: Request, res: Response) => {
  try {
    await prisma.item_category.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Item Stores
export const getItemStores = async (req: Request, res: Response) => {
  try {
    const stores = await prisma.item_store.findMany();
    res.json({ success: true, data: stores });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createItemStore = async (req: Request, res: Response) => {
  try {
    const store = await prisma.item_store.create({ data: req.body });
    res.json({ success: true, data: store });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateItemStore = async (req: Request, res: Response) => {
  try {
    const store = await prisma.item_store.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: store });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteItemStore = async (req: Request, res: Response) => {
  try {
    await prisma.item_store.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Item Suppliers
export const getItemSuppliers = async (req: Request, res: Response) => {
  try {
    const suppliers = await prisma.item_supplier.findMany();
    res.json({ success: true, data: suppliers });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createItemSupplier = async (req: Request, res: Response) => {
  try {
    const supplier = await prisma.item_supplier.create({ data: req.body });
    res.json({ success: true, data: supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateItemSupplier = async (req: Request, res: Response) => {
  try {
    const supplier = await prisma.item_supplier.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: supplier });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteItemSupplier = async (req: Request, res: Response) => {
  try {
    await prisma.item_supplier.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Languages
export const getLanguages = async (req: Request, res: Response) => {
  try {
    const languages = await prisma.languages.findMany();
    res.json({ success: true, data: languages });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createLanguage = async (req: Request, res: Response) => {
  try {
    const language = await prisma.languages.create({ data: req.body });
    res.json({ success: true, data: language });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateLanguage = async (req: Request, res: Response) => {
  try {
    const language = await prisma.languages.update({ where: { id: parseInt(req.params.id) }, data: req.body });
    res.json({ success: true, data: language });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteLanguage = async (req: Request, res: Response) => {
  try {
    await prisma.languages.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
