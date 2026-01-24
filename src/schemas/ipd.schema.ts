import { z } from 'zod';

export const createIpdSchema = z.object({
  patientId: z.string().cuid('Invalid patient ID'),
  height: z.string().optional(),
  weight: z.string().optional(),
  bp: z.string().optional(),
  room: z.string().optional(),
  bed: z.string().optional(),
  bedGroupId: z.string().optional(),
  caseType: z.string().optional(),
  casualty: z.string().optional(),
  symptoms: z.string().optional(),
  knownAllergies: z.string().optional(),
  note: z.string().optional(),
  reference: z.string().optional(),
  consDoctor: z.string().min(1, 'Consultant doctor is required'),
  amount: z.string().optional(),
  creditLimit: z.string().optional(),
  tax: z.string().optional(),
  paymentMode: z.string().optional(),
  dateTime: z.string().datetime('Invalid date time')
});

export const updateIpdSchema = createIpdSchema.partial();