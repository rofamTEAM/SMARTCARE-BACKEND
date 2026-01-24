import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as appointmentController from '../controllers/appointment.controller';

jest.mock('@prisma/client');
jest.mock('../utils/email.utils');

const mockPrisma = {
  appointment: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Appointment Controller', () => {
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

  describe('GET /appointments', () => {
    it('should return appointments with pagination', async () => {
      const mockAppointments = [
        { id: 1, patientName: 'John Doe', doctor: 'Dr. Smith', appointmentStatus: 'pending' },
        { id: 2, patientName: 'Jane Doe', doctor: 'Dr. Jones', appointmentStatus: 'approved' }
      ];
      mockPrisma.appointment.findMany.mockResolvedValue(mockAppointments);
      mockPrisma.appointment.count.mockResolvedValue(2);

      req.query = { page: '1', limit: '10' };

      await appointmentController.getAppointments(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAppointments,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          pages: 1
        }
      });
    });

    it('should filter by status', async () => {
      req.query = { status: 'approved' };
      mockPrisma.appointment.findMany.mockResolvedValue([]);
      mockPrisma.appointment.count.mockResolvedValue(0);

      await appointmentController.getAppointments(req as Request, res as Response);

      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        where: { appointmentStatus: 'approved' },
        orderBy: { createdAt: 'desc' }
      });
    });
  });

  describe('POST /appointments', () => {
    it('should create appointment and send email', async () => {
      const appointmentData = {
        patientId: 1,
        patientName: 'John Doe',
        email: 'john@example.com',
        date: '2024-01-15T10:00:00Z',
        doctor: 'Dr. Smith',
        amount: '500'
      };
      const mockCreatedAppointment = { id: 1, appointmentNo: 'APT001', ...appointmentData };
      
      req.body = appointmentData;
      mockPrisma.appointment.create.mockResolvedValue(mockCreatedAppointment);

      await appointmentController.createAppointment(req as Request, res as Response);

      expect(mockPrisma.appointment.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          ...appointmentData,
          appointmentNo: expect.any(String),
          appointmentStatus: 'pending',
          source: 'online'
        })
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedAppointment,
        message: 'Appointment created successfully'
      });
    });
  });

  describe('PATCH /appointments/:id/approve', () => {
    it('should approve appointment', async () => {
      const mockAppointment = { 
        id: 1, 
        patientName: 'John Doe', 
        email: 'john@example.com',
        appointmentStatus: 'approved' 
      };
      
      req.params = { id: '1' };
      mockPrisma.appointment.update.mockResolvedValue(mockAppointment);

      await appointmentController.approveAppointment(req as Request, res as Response);

      expect(mockPrisma.appointment.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { appointmentStatus: 'approved' }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAppointment,
        message: 'Appointment approved successfully'
      });
    });
  });

  describe('PATCH /appointments/:id/reject', () => {
    it('should reject appointment', async () => {
      const mockAppointment = { 
        id: 1, 
        patientName: 'John Doe',
        email: 'john@example.com', 
        appointmentStatus: 'rejected' 
      };
      
      req.params = { id: '1' };
      mockPrisma.appointment.update.mockResolvedValue(mockAppointment);

      await appointmentController.rejectAppointment(req as Request, res as Response);

      expect(mockPrisma.appointment.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { appointmentStatus: 'rejected' }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockAppointment,
        message: 'Appointment rejected successfully'
      });
    });
  });

  describe('GET /appointments/today', () => {
    it('should return today appointments', async () => {
      const mockTodayAppointments = [
        { id: 1, patientName: 'John Doe', date: new Date() }
      ];
      mockPrisma.appointment.findMany.mockResolvedValue(mockTodayAppointments);

      await appointmentController.getTodayAppointments(req as Request, res as Response);

      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith({
        where: {
          date: {
            gte: expect.any(Date),
            lt: expect.any(Date)
          }
        },
        orderBy: { date: 'asc' }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockTodayAppointments
      });
    });
  });

  describe('DELETE /appointments/:id', () => {
    it('should delete appointment', async () => {
      req.params = { id: '1' };
      mockPrisma.appointment.delete.mockResolvedValue({ id: 1 });

      await appointmentController.deleteAppointment(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Appointment deleted successfully'
      });
    });
  });
});