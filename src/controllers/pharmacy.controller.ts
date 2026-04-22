import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiResponse } from '@/types/api.types';
import { mapCamelToSnakeKeys } from '../utils/fieldMapper';

const prisma = new PrismaClient();

export const getPharmacyStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [medicines, sales, revenue] = await Promise.all([
      prisma.medicine.count().catch(() => 0),
      (prisma as any).pharmacy_bills?.count?.().catch(() => 0) || 0,
      (prisma as any).pharmacy_bills?.aggregate?.({ _sum: { total_amount: true } }).catch(() => ({ _sum: { total_amount: 0 } })) || { _sum: { total_amount: 0 } }
    ]);
    res.json({ success: true, data: { medicines, sales, revenue: revenue._sum?.total_amount || 0 } });
  } catch (error: any) {
    res.json({ success: true, data: { medicines: 0, sales: 0, revenue: 0 } });
  }
};

export const getAllMedicines = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, categoryId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (search) where.medicine_name = { contains: search as string, mode: 'insensitive' };
    if (categoryId) where.medicine_category_id = categoryId;

    const [medicines, total] = await Promise.all([
      prisma.medicine_dosage.findMany({ where, skip, take: Number(limit), orderBy: { created_at: 'desc' } }),
      prisma.medicine_dosage.count({ where })
    ]);

    res.json({
      success: true, message: 'Medicines retrieved successfully',
      data: { medicines, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } }
    } as ApiResponse);
  } catch (error) {
    console.error('Get medicines error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getMedicineById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const medicine = await prisma.medicine_dosage.findUnique({ where: { id: parseInt(id) } });

    if (!medicine) {
      res.status(404).json({ success: false, message: 'Medicine not found' } as ApiResponse);
      return;
    }

    res.json({ success: true, message: 'Medicine retrieved successfully', data: { medicine } } as ApiResponse);
  } catch (error) {
    console.error('Get medicine by ID error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    mappedData.is_active = 'yes';

    const medicine = await prisma.medicine_dosage.create({ data: mappedData });
    res.status(201).json({ 
      success: true, 
      message: 'Medicine created successfully', 
      data: { medicine } 
    } as ApiResponse);
  } catch (error) {
    console.error('Create medicine error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const updateMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const mappedData = mapCamelToSnakeKeys(req.body);
    const medicine = await prisma.medicine_dosage.update({ where: { id: parseInt(id) }, data: mappedData });
    res.json({ success: true, message: 'Medicine updated successfully', data: { medicine } } as ApiResponse);
  } catch (error) {
    console.error('Update medicine error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const deleteMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.medicine_dosage.delete({ where: { id: parseInt(id) } });
    res.json({ success: true, message: 'Medicine deleted successfully' } as ApiResponse);
  } catch (error) {
    console.error('Delete medicine error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getMedicineCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.medicine_category.findMany({ orderBy: { medicine_category: 'asc' } });
    res.json({ success: true, message: 'Medicine categories retrieved successfully', data: { categories } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createMedicineCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const category = await prisma.medicine_category.create({ data: mappedData });
    res.status(201).json({ success: true, message: 'Medicine category created successfully', data: { category } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getAllBills = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, patientId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (patientId) where.patient_id = patientId;

    const [bills, total] = await Promise.all([
      prisma.pharmacy_bill_basic.findMany({ where, skip, take: Number(limit), orderBy: { created_at: 'desc' } }),
      prisma.pharmacy_bill_basic.count({ where })
    ]);

    res.json({
      success: true, message: 'Pharmacy bills retrieved successfully',
      data: { bills, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } }
    } as ApiResponse);
  } catch (error) {
    console.error('Get bills error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getBillById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const bill = await prisma.pharmacy_bill_basic.findUnique({ where: { id: parseInt(id) } });

    if (!bill) {
      res.status(404).json({ success: false, message: 'Bill not found' } as ApiResponse);
      return;
    }

    res.json({ success: true, message: 'Bill retrieved successfully', data: { bill } } as ApiResponse);
  } catch (error) {
    console.error('Get bill by ID error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createBill = async (req: Request, res: Response): Promise<void> => {
  try {
    const billData = mapCamelToSnakeKeys({
      ...req.body,
      billNo: `PH${Date.now()}`,
      date: new Date(),
      generatedBy: req.user?.id || 1
    });

    const bill = await prisma.pharmacy_bill_basic.create({ data: billData as any });
    res.status(201).json({ success: true, message: 'Bill created successfully', data: { bill } } as ApiResponse);
  } catch (error) {
    console.error('Create bill error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getInventory = async (req: Request, res: Response): Promise<void> => {
  try {
    const inventory = await prisma.medicine_batch_details.findMany({
      orderBy: { expiry_date_format: 'asc' }
    });
    res.json({ success: true, message: 'Inventory retrieved successfully', data: { inventory } } as ApiResponse);
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getExpiringMedicines = async (req: Request, res: Response): Promise<void> => {
  try {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiring = await prisma.medicine_batch_details.findMany({
      where: { expiry_date_format: { lte: thirtyDaysFromNow } },
      orderBy: { expiry_date_format: 'asc' }
    });

    res.json({ success: true, message: 'Expiring medicines retrieved successfully', data: { expiring } } as ApiResponse);
  } catch (error) {
    console.error('Get expiring medicines error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const addStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const mappedData = mapCamelToSnakeKeys(req.body);
    const stock = await prisma.medicine_batch_details.create({ data: mappedData as any });
    res.status(201).json({ success: true, message: 'Stock added successfully', data: { stock } } as ApiResponse);
  } catch (error) {
    console.error('Add stock error:', error);
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};