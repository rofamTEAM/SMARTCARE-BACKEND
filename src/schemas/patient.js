const { z } = require('zod');
const { Gender } = require('./user');

const patientCreateSchema = z.object({
  patientName: z.string().min(1),
  age: z.string().optional(),
  month: z.string().optional(),
  image: z.string().optional(),
  mobileNo: z.string().optional(),
  email: z.string().email().optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: Gender.optional(),
  maritalStatus: z.string().optional(),
  bloodGroup: z.string().optional(),
  address: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianAddress: z.string().optional(),
  guardianEmail: z.string().email().optional(),
  patientType: z.string().optional(),
  creditLimit: z.string().optional(),
  organisation: z.string().optional(),
  knownAllergies: z.string().optional(),
  note: z.string().optional(),
});

const patientUpdateSchema = z.object({
  patientName: z.string().min(1).optional(),
  age: z.string().optional(),
  month: z.string().optional(),
  image: z.string().optional(),
  mobileNo: z.string().optional(),
  email: z.string().email().optional(),
  dateOfBirth: z.string().datetime().optional(),
  gender: Gender.optional(),
  maritalStatus: z.string().optional(),
  bloodGroup: z.string().optional(),
  address: z.string().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianAddress: z.string().optional(),
  guardianEmail: z.string().email().optional(),
  isActive: z.boolean().optional(),
  discharged: z.string().optional(),
  patientType: z.string().optional(),
  creditLimit: z.string().optional(),
  organisation: z.string().optional(),
  knownAllergies: z.string().optional(),
  note: z.string().optional(),
});

module.exports = {
  patientCreateSchema,
  patientUpdateSchema,
};