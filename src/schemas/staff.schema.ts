import { z } from 'zod';

export const createStaffSchema = z.object({
  userId: z.string().cuid('Invalid user ID'),
  employeeId: z.string().min(1, 'Employee ID is required'),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  contactNo: z.string().optional(),
  email: z.string().email('Invalid email format').optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  bloodGroup: z.string().optional(),
  qualification: z.string().optional(),
  workExp: z.string().optional(),
  specialization: z.string().optional(),
  surname: z.string().optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  emergencyContactNo: z.string().optional(),
  dob: z.string().datetime().optional(),
  maritalStatus: z.string().optional(),
  dateOfJoining: z.string().datetime().optional(),
  dateOfLeaving: z.string().datetime().optional(),
  localAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  note: z.string().optional(),
  image: z.string().optional(),
  basicSalary: z.string().optional(),
  isActive: z.boolean().optional()
});

export const updateStaffSchema = z.object({
  department: z.string().min(1, 'Department is required').optional(),
  designation: z.string().min(1, 'Designation is required').optional(),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  contactNo: z.string().optional(),
  email: z.string().email('Invalid email format').optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  bloodGroup: z.string().optional(),
  qualification: z.string().optional(),
  workExp: z.string().optional(),
  specialization: z.string().optional(),
  surname: z.string().optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  emergencyContactNo: z.string().optional(),
  dob: z.string().datetime().optional(),
  maritalStatus: z.string().optional(),
  dateOfJoining: z.string().datetime().optional(),
  dateOfLeaving: z.string().datetime().optional(),
  localAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  note: z.string().optional(),
  image: z.string().optional(),
  basicSalary: z.string().optional(),
  isActive: z.boolean().optional()
});

export const attendanceSchema = z.object({
  date: z.string().datetime('Invalid date format'),
  attendanceType: z.enum(['Present', 'Absent', 'Late', 'Half Day']),
  remark: z.string().optional()
});

export const leaveRequestSchema = z.object({
  leaveTypeId: z.string().cuid('Invalid leave type ID'),
  leaveFromDate: z.string().datetime('Invalid from date'),
  leaveToDate: z.string().datetime('Invalid to date'),
  employeeRemark: z.string().optional(),
  documentFile: z.string().optional()
});