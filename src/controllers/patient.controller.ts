import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';

export const createPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      patientUniqueId,
      patientName,
      age,
      month,
      gender,
      email,
      mobileno,
      dob,
      bloodGroup,
      address,
      guardianName,
      guardianPhone,
      guardianAddress,
      guardianEmail,
      maritalStatus,
      patientType,
      organisation,
      knownAllergies,
      creditLimit,
      note,
      image
    } = req.body;

    const patient = await prisma.patients.create({
      data: {
        patientUniqueId: patientUniqueId || Math.floor(Math.random() * 1000000),
        patientName,
        age: age.toString(),
        month: month || 'January',
        gender,
        email,
        mobileno,
        dob: dob ? new Date(dob) : null,
        bloodGroup,
        address,
        guardianName,
        guardianPhone,
        guardianAddress,
        guardianEmail,
        maritalStatus,
        patientType: patientType || 'General',
        organisation: organisation || 'Self',
        knownAllergies: knownAllergies || 'None',
        creditLimit,
        note: note || '',
        image: image || '',
        discharged: 'No',
        oldPatient: 'No',
        isIpd: 'No',
        appKey: `PAT${Date.now()}`,
        disableAt: new Date()
      }
    });

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: { patient }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getAllPatients = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { patientName: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { mobileno: { contains: search as string } }
      ];
    }

    if (status) {
      where.isActive = status;
    }

    const [patients, total] = await Promise.all([
      prisma.patients.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.patients.count({ where })
    ]);

    res.json({
      success: true,
      message: 'Patients retrieved successfully',
      data: {
        patients,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getPatientById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const patient = await prisma.patients.findUnique({
      where: { id: parseInt(id) }
    });

    if (!patient) {
      res.status(404).json({
        success: false,
        message: 'Patient not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      message: 'Patient retrieved successfully',
      data: { patient }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const updatePatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const patient = await prisma.patients.update({
      where: { id: parseInt(id) },
      data: {
        ...updateData,
        age: updateData.age?.toString(),
        dob: updateData.dob ? new Date(updateData.dob) : undefined
      }
    });

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: { patient }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const deletePatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.patients.update({
      where: { id: parseInt(id) },
      data: { isActive: 'no' }
    });

    res.json({
      success: true,
      message: 'Patient deactivated successfully'
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};