import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  roleEnum: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PHARMACIST', 'LAB_TECHNICIAN', 'RECEPTIONIST', 'ACCOUNTANT', 'PATHOLOGIST', 'RADIOLOGIST', 'PHYSIOTHERAPIST', 'PEDIATRICIAN', 'GYNAECOLOGIST', 'HR_MANAGER']).optional()
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  roleEnum: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PHARMACIST', 'LAB_TECHNICIAN', 'RECEPTIONIST', 'ACCOUNTANT', 'PATHOLOGIST', 'RADIOLOGIST', 'PHYSIOTHERAPIST', 'PEDIATRICIAN', 'GYNAECOLOGIST', 'HR_MANAGER']).optional(),
  isActive: z.boolean().optional()
});