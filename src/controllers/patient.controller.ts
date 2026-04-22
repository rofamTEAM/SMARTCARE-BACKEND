import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';
import { mapPatientCamelToSnake } from '../utils/fieldMapper';
import webSocketService from '../services/websocket.service';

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

    // Map camelCase to snake_case using the field mapper
    const mappedData = mapPatientCamelToSnake({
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
    });

    // Set default values for fields not provided
    const patientData = {
      ...mappedData,
      patient_unique_id: mappedData.patient_unique_id || Math.floor(Math.random() * 1000000),
      age: mappedData.age ? mappedData.age.toString() : '0',
      month: mappedData.month || 'January',
      address: mappedData.address || 'Not provided',
      blood_group: mappedData.blood_group || 'Unknown',
      guardian_name: mappedData.guardian_name || '',
      guardian_phone: mappedData.guardian_phone || '',
      guardian_address: mappedData.guardian_address || '',
      guardian_email: mappedData.guardian_email || '',
      marital_status: mappedData.marital_status || 'Single',
      patient_type: mappedData.patient_type || 'General',
      organisation: mappedData.organisation || 'Self',
      known_allergies: mappedData.known_allergies || 'None',
      credit_limit: mappedData.credit_limit || '0',
      note: mappedData.note || '',
      image: mappedData.image || '',
      discharged: 'No',
      old_patient: 'No',
      is_ipd: 'No',
      app_key: `PAT${Date.now()}`,
      disable_at: new Date(),
      dob: mappedData.dob ? new Date(mappedData.dob) : null
    };

    const patient = await prisma.patients.create({
      data: patientData
    });

    // Emit WebSocket event to notify admins and receptionists
    webSocketService.notifyAdminsPatientCreated(patient);
    webSocketService.notifyReceptionistsPatientCreated(patient);

    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: patient
    } as ApiResponse);
  } catch (error) {
    console.error('Create patient error:', error);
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
        { patient_name: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        { mobileno: { contains: search as string, mode: 'insensitive' } },
        { address: { contains: search as string, mode: 'insensitive' } },
        { guardian_name: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (status) {
      where.is_active = status;
    }

    const [patients, total] = await Promise.all([
      prisma.patients.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { created_at: 'desc' }
      }),
      prisma.patients.count({ where })
    ]);

    res.json({
      success: true,
      message: 'Patients retrieved successfully',
      data: patients,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    } as ApiResponse);
  } catch (error) {
    console.error('Get all patients error:', error);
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
      data: patient
    } as ApiResponse);
  } catch (error) {
    console.error('Get patient by ID error:', error);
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

    // Use the field mapper to convert camelCase to snake_case
    const mappedData = mapPatientCamelToSnake(updateData);

    // Handle type conversions
    if (mappedData.age) mappedData.age = mappedData.age.toString();
    if (mappedData.dob) mappedData.dob = new Date(mappedData.dob);

    const patient = await prisma.patients.update({
      where: { id: parseInt(id) },
      data: mappedData
    });

    // Emit WebSocket event to notify about patient update
    webSocketService.broadcastPatientUpdate(patient);

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: patient
    } as ApiResponse);
  } catch (error) {
    console.error('Update patient error:', error);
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
    const patientId = parseInt(id);

    if (isNaN(patientId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid patient ID format'
      } as ApiResponse);
      return;
    }

    const patient = await prisma.patients.findUnique({
      where: { id: patientId }
    });

    if (!patient) {
      res.status(404).json({
        success: false,
        message: 'Patient not found'
      } as ApiResponse);
      return;
    }

    await prisma.patients.delete({
      where: { id: patientId }
    });

    // Emit WebSocket event to notify about patient deletion
    const patientName = patient.patient_name || 'Unknown';
    webSocketService.broadcastPatientDeleted(patientId, patientName);

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    } as ApiResponse);
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};