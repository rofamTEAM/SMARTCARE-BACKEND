import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { ApiResponse } from '../types/api.types';

const prisma = new PrismaClient();

export const getDepartments = async (req: Request, res: Response): Promise<void> => {
  try {
    const departments = await prisma.department.findMany({ orderBy: { department_name: 'asc' } });
    res.json({
      success: true,
      message: 'Departments retrieved successfully',
      data: { departments }
    } as ApiResponse);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getDepartmentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const department = await prisma.department.findUnique({ where: { id: parseInt(id) } });

    if (!department) {
      res.status(404).json({ success: false, message: 'Department not found' } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      message: 'Department retrieved successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Get department by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const createDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const department = await prisma.department.create({ data: req.body });
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create department',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const updateDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const department = await prisma.department.update({
      where: { id: parseInt(id) },
      data: req.body
    });
    res.json({
      success: true,
      message: 'Department updated successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update department',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const deleteDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.department.delete({ where: { id: parseInt(id) } });
    res.json({
      success: true,
      message: 'Department deleted successfully'
    } as ApiResponse);
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete department',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};