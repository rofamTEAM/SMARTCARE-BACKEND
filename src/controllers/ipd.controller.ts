import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiResponse } from '@/types/api.types';

const prisma = new PrismaClient();

export const getAllIpdRecords = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, discharged } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (discharged !== undefined) where.discharged = discharged === 'true' ? 'yes' : 'no';

    const [records, total] = await Promise.all([
      prisma.ipdDetails.findMany({
        where,
        skip,
        take: Number(limit),
        include: { patient: { select: { id: true, patientName: true, mobileNo: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.ipdDetails.count({ where })
    ]);

    res.json({
      success: true,
      message: 'IPD records retrieved successfully',
      data: { records, pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / Number(limit)) } }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getIpdById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const record = await prisma.ipdDetails.findUnique({ where: { id }, include: { patient: true } });

    if (!record) {
      res.status(404).json({ success: false, message: 'IPD record not found' } as ApiResponse);
      return;
    }

    res.json({ success: true, message: 'IPD record retrieved successfully', data: { record } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createIpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const ipdData = req.body;
    ipdData.ipdNo = `IPD${Date.now()}`;

    const record = await prisma.ipdDetails.create({ data: ipdData, include: { patient: true } });
    res.status(201).json({ success: true, message: 'IPD record created successfully', data: { record } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const updateIpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const record = await prisma.ipdDetails.update({ where: { id }, data: req.body, include: { patient: true } });
    res.json({ success: true, message: 'IPD record updated successfully', data: { record } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const deleteIpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.ipdDetails.delete({ where: { id } });
    res.json({ success: true, message: 'IPD record deleted successfully' } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const dischargePatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const record = await prisma.ipdDetails.update({ where: { id }, data: { discharged: 'yes', dischargedDate: new Date() } });
    res.json({ success: true, message: 'Patient discharged successfully', data: { record } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getIpdByPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId } = req.params;
    const records = await prisma.ipdDetails.findMany({ where: { patientId }, orderBy: { createdAt: 'desc' } });
    res.json({ success: true, message: 'Patient IPD records retrieved successfully', data: { records } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getIpdBilling = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const billing = await prisma.ipdBilling.findFirst({ where: { ipdId: id } });
    res.json({ success: true, message: 'IPD billing retrieved successfully', data: { billing } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const createIpdBilling = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const billing = await prisma.ipdBilling.create({ data: { ipdId: id, generatedBy: req.user?.id, ...req.body } });
    res.status(201).json({ success: true, message: 'IPD billing created successfully', data: { billing } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const getIpdPrescriptions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const prescriptions = await prisma.ipdPrescriptionDetails.findMany({ where: { ipdId: id } });
    res.json({ success: true, message: 'IPD prescriptions retrieved successfully', data: { prescriptions } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};

export const addIpdPrescription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const prescription = await prisma.ipdPrescriptionDetails.create({ data: { ipdId: id, ...req.body } });
    res.status(201).json({ success: true, message: 'IPD prescription added successfully', data: { prescription } } as ApiResponse);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error', error: error instanceof Error ? error.message : 'Unknown error' } as ApiResponse);
  }
};