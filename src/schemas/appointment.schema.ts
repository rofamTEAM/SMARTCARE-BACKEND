import { z } from 'zod';

export const createAppointmentSchema = z.object({
  patientId: z.string().cuid('Invalid patient ID'),
  dateTime: z.string().datetime('Invalid date time'),
  patientName: z.string().optional(),
  gender: z.string().optional(),
  email: z.string().email().optional(),
  mobileNo: z.string().optional(),
  doctor: z.string().optional(),
  amount: z.string().optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  isOpd: z.string().optional(),
  isIpd: z.string().optional(),
  age: z.number().optional(),
  address: z.string().optional()
});

export const updateAppointmentSchema = z.object({
  dateTime: z.string().datetime('Invalid date time').optional(),
  patientName: z.string().optional(),
  gender: z.string().optional(),
  email: z.string().email().optional(),
  mobileNo: z.string().optional(),
  doctor: z.string().optional(),
  amount: z.string().optional(),
  message: z.string().optional(),
  appointmentStatus: z.enum(['SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']).optional(),
  source: z.string().optional(),
  isOpd: z.string().optional(),
  isIpd: z.string().optional(),
  age: z.number().optional(),
  address: z.string().optional()
});