const { z } = require('zod');

const Role = z.enum([
  'USER', 'ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE', 'PHARMACIST',
  'LAB_TECHNICIAN', 'RECEPTIONIST', 'ACCOUNTANT', 'PATHOLOGIST',
  'RADIOLOGIST', 'PHYSIOTHERAPIST', 'PEDIATRICIAN', 'GYNAECOLOGIST', 'HR_MANAGER'
]);

const Gender = z.enum(['MALE', 'FEMALE', 'OTHER']);

const userCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: Role.default('USER'),
});

const userLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const userUpdateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  role: Role.optional(),
  isActive: z.boolean().optional(),
});

module.exports = {
  Role,
  Gender,
  userCreateSchema,
  userLoginSchema,
  userUpdateSchema,
};