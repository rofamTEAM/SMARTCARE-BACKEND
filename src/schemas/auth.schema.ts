import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  username: z.string().optional(),
  password: z.string().min(1, 'Password is required')
}).refine(
  (data) => data.email || data.username,
  { message: 'Either email or username is required' }
);

export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  username: z.string().optional(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[^a-zA-Z\d\s]/, 'Password must contain at least one special character'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be at most 100 characters'),
  roleEnum: z.enum(['USER', 'ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PHARMACIST', 'LAB_TECHNICIAN', 'RECEPTIONIST', 'ACCOUNTANT', 'PATHOLOGIST', 'RADIOLOGIST', 'PHYSIOTHERAPIST', 'PEDIATRICIAN', 'GYNAECOLOGIST', 'HR_MANAGER']).optional()
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[^a-zA-Z\d\s]/, 'Password must contain at least one special character')
});