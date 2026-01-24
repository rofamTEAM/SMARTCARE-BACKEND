import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as patientController from '../controllers/patient.controller';

jest.mock('@prisma/client');

const mockPrisma = {
  patients: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Patient Controller', () => {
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

  describe('GET /patients', () => {
    it('should return patients with pagination', async () => {
      const mockPatients = [
        { id: 1, patientName: 'John Doe', age: '30' },
        { id: 2, patientName: 'Jane Smith', age: '25' }
      ];
      mockPrisma.patients.findMany.mockResolvedValue(mockPatients);
      mockPrisma.patients.count.mockResolvedValue(2);

      req.query = { page: '1', limit: '10' };

      await patientController.getPatients(req as Request, res as Response);

      expect(mockPrisma.patients.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        orderBy: { createdAt: 'desc' }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPatients,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          pages: 1
        }
      });
    });

    it('should handle search query', async () => {
      req.query = { search: 'John' };
      mockPrisma.patients.findMany.mockResolvedValue([]);
      mockPrisma.patients.count.mockResolvedValue(0);

      await patientController.getPatients(req as Request, res as Response);

      expect(mockPrisma.patients.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        where: {
          OR: [
            { patientName: { contains: 'John', mode: 'insensitive' } },
            { mobileno: { contains: 'John', mode: 'insensitive' } },
            { email: { contains: 'John', mode: 'insensitive' } }
          ]
        },
        orderBy: { createdAt: 'desc' }
      });
    });
  });

  describe('GET /patients/:id', () => {
    it('should return patient by id', async () => {
      const mockPatient = { id: 1, patientName: 'John Doe' };
      req.params = { id: '1' };
      mockPrisma.patients.findUnique.mockResolvedValue(mockPatient);

      await patientController.getPatientById(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPatient
      });
    });

    it('should return 404 if patient not found', async () => {
      req.params = { id: '999' };
      mockPrisma.patients.findUnique.mockResolvedValue(null);

      await patientController.getPatientById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Patient not found'
      });
    });
  });

  describe('POST /patients', () => {
    it('should create new patient', async () => {
      const patientData = {
        patientName: 'John Doe',
        age: '30',
        gender: 'Male',
        mobileno: '1234567890'
      };
      const mockCreatedPatient = { id: 1, ...patientData };
      
      req.body = patientData;
      mockPrisma.patients.create.mockResolvedValue(mockCreatedPatient);

      await patientController.createPatient(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedPatient,
        message: 'Patient created successfully'
      });
    });

    it('should handle creation errors', async () => {
      req.body = { patientName: 'John Doe' };
      mockPrisma.patients.create.mockRejectedValue(new Error('Validation failed'));

      await patientController.createPatient(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create patient'
      });
    });
  });

  describe('PUT /patients/:id', () => {
    it('should update patient', async () => {
      const updateData = { patientName: 'John Updated' };
      const mockUpdatedPatient = { id: 1, ...updateData };
      
      req.params = { id: '1' };
      req.body = updateData;
      mockPrisma.patients.update.mockResolvedValue(mockUpdatedPatient);

      await patientController.updatePatient(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedPatient,
        message: 'Patient updated successfully'
      });
    });
  });

  describe('DELETE /patients/:id', () => {
    it('should delete patient', async () => {
      req.params = { id: '1' };
      mockPrisma.patients.delete.mockResolvedValue({ id: 1 });

      await patientController.deletePatient(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Patient deleted successfully'
      });
    });
  });
});