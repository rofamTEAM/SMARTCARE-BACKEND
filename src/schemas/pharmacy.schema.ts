import { z } from 'zod';

export const createMedicineSchema = z.object({
  medicineName: z.string().min(1, 'Medicine name is required'),
  medicineCategoryId: z.number().int().positive('Invalid medicine category ID'),
  medicineImage: z.string().optional(),
  medicineCompany: z.string().optional(),
  medicineComposition: z.string().optional(),
  medicineGroup: z.string().optional(),
  unit: z.string().optional(),
  minLevel: z.string().optional(),
  reorderLevel: z.string().optional(),
  vat: z.string().optional(),
  unitPacking: z.string().optional(),
  supplier: z.string().optional(),
  vatAc: z.string().optional(),
  note: z.string().optional()
});

export const updateMedicineSchema = createMedicineSchema.partial();

export const billSchema = z.object({
  patientId: z.number().int().positive('Invalid patient ID'),
  customerName: z.string().optional(),
  customerType: z.string().optional(),
  doctorName: z.string().optional(),
  file: z.string().optional(),
  opdIpdNo: z.string().optional(),
  total: z.number().optional(),
  discount: z.number().optional(),
  tax: z.number().optional(),
  netAmount: z.number().optional(),
  note: z.string().optional()
});