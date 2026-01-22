import { z } from 'zod';
import { Gender } from './user';

export const appointmentCreateSchema = z.object({
  patientId: z.string(),
  dateTime: z.string().datetime(),
  patientName: z.string().optional(),
  gender: z.string().optional(),
  email: z.string().email().optional(),
  mobileNo: z.string().optional(),
  doctor: z.string().optional(),
  amount: z.string().optional(),
  message: z.string().optional(),
  source: z.string().default('Offline'),
  isOpd: z.string().optional(),
  isIpd: z.string().optional(),
  age: z.number().optional(),
  address: z.string().optional(),
});

export const appointmentUpdateSchema = z.object({
  dateTime: z.string().datetime().optional(),
  patientName: z.string().optional(),
  gender: z.string().optional(),
  email: z.string().email().optional(),
  mobileNo: z.string().optional(),
  doctor: z.string().optional(),
  amount: z.string().optional(),
  message: z.string().optional(),
  appointmentStatus: z.enum(['SCHEDULED', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW']).optional(),
  age: z.number().optional(),
  address: z.string().optional(),
});

export const opdCreateSchema = z.object({
  patientId: z.string(),
  appointmentDate: z.string().datetime(),
  caseType: z.string().optional(),
  casualty: z.string().default('No'),
  symptoms: z.string().optional(),
  bp: z.string().optional(),
  height: z.string().optional(),
  weight: z.string().optional(),
  knownAllergies: z.string().optional(),
  noteRemark: z.string().optional(),
  refference: z.string().optional(),
  consultantDoctor: z.string(),
  amount: z.number().default(0),
  tax: z.number().default(0),
  paymentMode: z.string().default('Cash'),
  headerNote: z.string().optional(),
  footerNote: z.string().optional(),
});

export const ipdCreateSchema = z.object({
  patientId: z.string(),
  height: z.string().optional(),
  weight: z.string().optional(),
  bp: z.string().optional(),
  room: z.string().optional(),
  bed: z.string().optional(),
  bedGroupId: z.string().optional(),
  caseType: z.string().optional(),
  casualty: z.string().default('No'),
  symptoms: z.string().optional(),
  knownAllergies: z.string().optional(),
  note: z.string().optional(),
  reference: z.string().optional(),
  consultantDoctor: z.string(),
  amount: z.number().default(0),
  creditLimit: z.number().default(0),
  tax: z.number().default(0),
  paymentMode: z.string().default('Cash'),
  date: z.string().datetime(),
});

export const staffCreateSchema = z.object({
  userId: z.string(),
  employeeId: z.string(),
  department: z.string(),
  designation: z.string(),
  qualification: z.string().optional(),
  workExperience: z.string().optional(),
  specialization: z.string().optional(),
  surname: z.string().optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  contactNo: z.string().optional(),
  emergencyContactNo: z.string().optional(),
  dateOfBirth: z.string().datetime().optional(),
  maritalStatus: z.string().optional(),
  dateOfJoining: z.string().datetime().optional(),
  dateOfLeaving: z.string().datetime().optional(),
  localAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  note: z.string().optional(),
  image: z.string().optional(),
  gender: Gender.optional(),
  bloodGroup: z.string().optional(),
  accountTitle: z.string().optional(),
  bankAccountNo: z.string().optional(),
  bankName: z.string().optional(),
  ifscCode: z.string().optional(),
  bankBranch: z.string().optional(),
  payScale: z.string().optional(),
  basicSalary: z.number().optional(),
  epfNo: z.string().optional(),
  contractType: z.string().optional(),
  shift: z.string().optional(),
  location: z.string().optional(),
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
export type OpdCreateInput = z.infer<typeof opdCreateSchema>;
export type IpdCreateInput = z.infer<typeof ipdCreateSchema>;
export type StaffCreateInput = z.infer<typeof staffCreateSchema>;