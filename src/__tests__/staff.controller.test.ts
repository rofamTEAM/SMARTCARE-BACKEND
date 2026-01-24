import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as staffController from '../controllers/staff.controller';

jest.mock('@prisma/client');
jest.mock('bcryptjs');

const mockPrisma = {
  staff: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  department: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  staffDesignation: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Staff Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = { query: {}, params: {}, body: {} };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('GET /staff', () => {
    it('should return staff with pagination', async () => {
      const mockStaff = [
        { id: 1, name: 'Dr. Smith', department: 'Cardiology', designation: 'Doctor' },
        { id: 2, name: 'Nurse Jane', department: 'General', designation: 'Nurse' }
      ];
      mockPrisma.staff.findMany.mockResolvedValue(mockStaff);
      mockPrisma.staff.count.mockResolvedValue(2);

      req.query = { page: '1', limit: '10' };

      await staffController.getStaff(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockStaff,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          pages: 1
        }
      });
    });

    it('should filter by department', async () => {
      req.query = { department: 'Cardiology' };
      mockPrisma.staff.findMany.mockResolvedValue([]);
      mockPrisma.staff.count.mockResolvedValue(0);

      await staffController.getStaff(req as Request, res as Response);

      expect(mockPrisma.staff.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        where: { department: 'Cardiology' },
        orderBy: { createdAt: 'desc' }
      });
    });
  });

  describe('POST /staff', () => {
    it('should create new staff member', async () => {
      const staffData = {
        employeeId: 'EMP001',
        name: 'Dr. Smith',
        department: 'Cardiology',
        designation: 'Doctor',
        contactNo: '1234567890',
        email: 'dr.smith@hospital.com',
        password: 'password123'
      };
      const mockCreatedStaff = { id: 1, ...staffData, password: 'hashedPassword' };
      
      req.body = staffData;
      mockPrisma.staff.create.mockResolvedValue(mockCreatedStaff);

      await staffController.createStaff(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedStaff,
        message: 'Staff member created successfully'
      });
    });

    it('should handle duplicate employee ID', async () => {
      req.body = { employeeId: 'EMP001' };
      mockPrisma.staff.create.mockRejectedValue({ code: 'P2002' });

      await staffController.createStaff(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Employee ID already exists'
      });
    });
  });

  describe('GET /staff/doctors', () => {
    it('should return only doctors', async () => {
      const mockDoctors = [
        { id: 1, name: 'Dr. Smith', designation: 'Doctor' }
      ];
      mockPrisma.staff.findMany.mockResolvedValue(mockDoctors);

      await staffController.getDoctors(req as Request, res as Response);

      expect(mockPrisma.staff.findMany).toHaveBeenCalledWith({
        where: { designation: 'Doctor' },
        select: {
          id: true,
          name: true,
          employeeId: true,
          department: true,
          specialization: true,
          contactNo: true,
          email: true
        }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockDoctors
      });
    });
  });

  describe('GET /staff/nurses', () => {
    it('should return only nurses', async () => {
      const mockNurses = [
        { id: 1, name: 'Nurse Jane', designation: 'Nurse' }
      ];
      mockPrisma.staff.findMany.mockResolvedValue(mockNurses);

      await staffController.getNurses(req as Request, res as Response);

      expect(mockPrisma.staff.findMany).toHaveBeenCalledWith({
        where: { designation: 'Nurse' },
        select: {
          id: true,
          name: true,
          employeeId: true,
          department: true,
          contactNo: true,
          email: true
        }
      });
    });
  });

  describe('GET /staff/departments', () => {
    it('should return all departments', async () => {
      const mockDepartments = [
        { id: 1, departmentName: 'Cardiology' },
        { id: 2, departmentName: 'Neurology' }
      ];
      mockPrisma.department.findMany.mockResolvedValue(mockDepartments);

      await staffController.getDepartments(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockDepartments
      });
    });
  });

  describe('GET /staff/designations', () => {
    it('should return all designations', async () => {
      const mockDesignations = [
        { id: 1, designation: 'Doctor' },
        { id: 2, designation: 'Nurse' }
      ];
      mockPrisma.staffDesignation.findMany.mockResolvedValue(mockDesignations);

      await staffController.getDesignations(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockDesignations
      });
    });
  });

  describe('PUT /staff/:id', () => {
    it('should update staff member', async () => {
      const updateData = { name: 'Dr. Smith Updated' };
      const mockUpdatedStaff = { id: 1, ...updateData };
      
      req.params = { id: '1' };
      req.body = updateData;
      mockPrisma.staff.update.mockResolvedValue(mockUpdatedStaff);

      await staffController.updateStaff(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedStaff,
        message: 'Staff member updated successfully'
      });
    });
  });

  describe('DELETE /staff/:id', () => {
    it('should delete staff member', async () => {
      req.params = { id: '1' };
      mockPrisma.staff.delete.mockResolvedValue({ id: 1 });

      await staffController.deleteStaff(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Staff member deleted successfully'
      });
    });
  });
});