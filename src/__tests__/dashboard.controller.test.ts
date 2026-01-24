import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as dashboardController from '../controllers/dashboard.controller';

jest.mock('@prisma/client');

const mockPrisma = {
  patients: {
    count: jest.fn(),
    findMany: jest.fn(),
  },
  staff: {
    count: jest.fn(),
  },
  appointment: {
    count: jest.fn(),
    findMany: jest.fn(),
  },
  income: {
    aggregate: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Dashboard Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = {};
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('GET /dashboard/stats', () => {
    it('should return dashboard statistics', async () => {
      mockPrisma.patients.count.mockResolvedValue(150);
      mockPrisma.staff.count.mockResolvedValue(25);
      mockPrisma.appointment.count.mockResolvedValue(12);
      mockPrisma.income.aggregate.mockResolvedValue({ _sum: { amount: 50000 } });

      await dashboardController.getDashboardStats(req as Request, res as Response);

      expect(mockPrisma.patients.count).toHaveBeenCalled();
      expect(mockPrisma.staff.count).toHaveBeenCalled();
      expect(mockPrisma.appointment.count).toHaveBeenCalledWith({
        where: {
          date: {
            gte: expect.any(Date),
            lt: expect.any(Date)
          }
        }
      });
      expect(mockPrisma.income.aggregate).toHaveBeenCalledWith({
        _sum: { amount: true }
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          totalPatients: 150,
          totalStaff: 25,
          todayAppointments: 12,
          totalIncome: 50000
        }
      });
    });

    it('should handle null income aggregate', async () => {
      mockPrisma.patients.count.mockResolvedValue(150);
      mockPrisma.staff.count.mockResolvedValue(25);
      mockPrisma.appointment.count.mockResolvedValue(12);
      mockPrisma.income.aggregate.mockResolvedValue({ _sum: { amount: null } });

      await dashboardController.getDashboardStats(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          totalPatients: 150,
          totalStaff: 25,
          todayAppointments: 12,
          totalIncome: 0
        }
      });
    });

    it('should handle errors', async () => {
      mockPrisma.patients.count.mockRejectedValue(new Error('Database error'));

      await dashboardController.getDashboardStats(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch dashboard stats'
      });
    });
  });

  describe('GET /dashboard/recent-activities', () => {
    it('should return recent activities', async () => {
      const mockRecentPatients = [
        { patientName: 'John Doe', createdAt: new Date() },
        { patientName: 'Jane Smith', createdAt: new Date() }
      ];
      const mockRecentAppointments = [
        { patientName: 'John Doe', doctor: 'Dr. Smith', date: new Date() },
        { patientName: 'Jane Smith', doctor: 'Dr. Jones', date: new Date() }
      ];

      mockPrisma.patients.findMany.mockResolvedValue(mockRecentPatients);
      mockPrisma.appointment.findMany.mockResolvedValue(mockRecentAppointments);

      await dashboardController.getRecentActivities(req as Request, res as Response);

      expect(mockPrisma.patients.findMany).toHaveBeenCalledWith({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { patientName: true, createdAt: true }
      });
      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { patientName: true, doctor: true, date: true }
      });

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          recentPatients: mockRecentPatients,
          recentAppointments: mockRecentAppointments
        }
      });
    });

    it('should handle errors', async () => {
      mockPrisma.patients.findMany.mockRejectedValue(new Error('Database error'));

      await dashboardController.getRecentActivities(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch recent activities'
      });
    });
  });
});