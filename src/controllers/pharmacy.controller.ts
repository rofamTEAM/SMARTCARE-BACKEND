import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiResponse } from '@/types/api.types';

const prisma = new PrismaClient();

export const getAllMedicines = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, categoryId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (search) where.medicineName = { contains: search as string, mode: 'insensitive' };
    if (categoryId) where.medicineCategoryId = categoryId;

    const [medicines, total] = await Promise.all([
      prisma.pharmacy.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
      prisma.pharmacy.count({ where })
    ]);

    res.json({
      success: true, message: 'Medicines retrieved successfully',
      data: { medicines, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getMedicineById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const medicine = await prisma.pharmacy.findUnique({ where: { id } });

    if (!medicine) {
      res.status(404).json({ success: false, message: 'Medicine not found' } as ApiResponse);
      return;
    }

    res.json({ success: true, message: 'Medicine retrieved successfully', data: { medicine } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const medicine = await prisma.pharmacy.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Medicine created successfully', data: { medicine } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const updateMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const medicine = await prisma.pharmacy.update({ where: { id }, data: req.body });
    res.json({ success: true, message: 'Medicine updated successfully', data: { medicine } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const deleteMedicine = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.pharmacy.delete({ where: { id } });
    res.json({ success: true, message: 'Medicine deleted successfully' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getMedicineCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.medicineCategory.findMany({ orderBy: { medicineCategory: 'asc' } });
    res.json({ success: true, message: 'Medicine categories retrieved successfully', data: { categories } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createMedicineCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await prisma.medicineCategory.create({ data: req.body });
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
    if (patientId) where.patientId = patientId;

    const [bills, total] = await Promise.all([
      prisma.pharmacyBillBasic.findMany({ where, skip, take: Number(limit), include: { patient: { select: { id: true, patientName: true } } }, orderBy: { createdAt: 'desc' } }),
      prisma.pharmacyBillBasic.count({ where })
    ]);

    res.json({
      success: true, message: 'Pharmacy bills retrieved successfully',
      data: { bills, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getBillById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const bill = await prisma.pharmacyBillBasic.findUnique({ where: { id }, include: { patient: true } });

    if (!bill) {
      res.status(404).json({ success: false, message: 'Bill not found' } as ApiResponse);
      return;
    }

    res.json({ success: true, message: 'Bill retrieved successfully', data: { bill } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createBill = async (req: Request, res: Response): Promise<void> => {
  try {
    const billData = req.body;
    billData.billNo = `PH${Date.now()}`;
    billData.dateTime = new Date();
    billData.generatedBy = req.user?.id;

    const bill = await prisma.pharmacyBillBasic.create({ data: billData, include: { patient: true } });
    res.status(201).json({ success: true, message: 'Bill created successfully', data: { bill } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getInventory = async (req: Request, res: Response): Promise<void> => {
  try {
    const inventory = await prisma.medicineBatchDetails.findMany({
      include: { pharmacy: { select: { medicineName: true } } },
      orderBy: { expiryDateFormat: 'asc' }
    });
    res.json({ success: true, message: 'Inventory retrieved successfully', data: { inventory } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getExpiringMedicines = async (req: Request, res: Response): Promise<void> => {
  try {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiring = await prisma.medicineBatchDetails.findMany({
      where: { expiryDateFormat: { lte: thirtyDaysFromNow } },
      include: { pharmacy: { select: { medicineName: true } } },
      orderBy: { expiryDateFormat: 'asc' }
    });

    res.json({ success: true, message: 'Expiring medicines retrieved successfully', data: { expiring } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const addStock = async (req: Request, res: Response): Promise<void> => {
  try {
    const stock = await prisma.medicineBatchDetails.create({ data: req.body });
    res.status(201).json({ success: true, message: 'Stock added successfully', data: { stock } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};