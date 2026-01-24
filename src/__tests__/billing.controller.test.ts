import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as billingController from '../controllers/billing.controller';

jest.mock('@prisma/client');

const mockPrisma = {
  opdBilling: {
    findMany: jest.fn(),
  },
  ipdBilling: {
    findMany: jest.fn(),
  },
  pharmacyBillBasic: {
    findMany: jest.fn(),
  },
  payment: {
    create: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Billing Controller', () => {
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

  describe('GET /billing/opd', () => {
    it('should return OPD bills with pagination', async () => {
      const mockBills = [
        { id: 1, patientId: 1, opdId: 1, totalAmount: 1000, status: 'paid' },
        { id: 2, patientId: 2, opdId: 2, totalAmount: 1500, status: 'pending' }
      ];
      mockPrisma.opdBilling.findMany.mockResolvedValue(mockBills);

      req.query = { page: '1', limit: '10' };

      await billingController.getOpdBills(req as Request, res as Response);

      expect(mockPrisma.opdBilling.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        include: {
          patient: { select: { patientName: true } }
        }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockBills
      });
    });

    it('should handle errors', async () => {
      mockPrisma.opdBilling.findMany.mockRejectedValue(new Error('Database error'));

      await billingController.getOpdBills(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch OPD bills'
      });
    });
  });

  describe('GET /billing/ipd', () => {
    it('should return IPD bills with pagination', async () => {
      const mockBills = [
        { id: 1, patientId: 1, ipdId: 1, totalAmount: 5000, status: 'paid' }
      ];
      mockPrisma.ipdBilling.findMany.mockResolvedValue(mockBills);

      req.query = { page: '1', limit: '10' };

      await billingController.getIpdBills(req as Request, res as Response);

      expect(mockPrisma.ipdBilling.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockBills
      });
    });
  });

  describe('GET /billing/pharmacy', () => {
    it('should return pharmacy bills with pagination', async () => {
      const mockBills = [
        { id: 1, billNo: 'PH001', patientId: '1', netAmount: 500 }
      ];
      mockPrisma.pharmacyBillBasic.findMany.mockResolvedValue(mockBills);

      req.query = { page: '1', limit: '10' };

      await billingController.getPharmacyBills(req as Request, res as Response);

      expect(mockPrisma.pharmacyBillBasic.findMany).toHaveBeenCalledWith({
        skip: 0,
        take: 10
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockBills
      });
    });
  });

  describe('POST /billing/payments', () => {
    it('should record payment successfully', async () => {
      const paymentData = {
        patientId: 1,
        ipdId: 1,
        paidAmount: 1000,
        paymentMode: 'Cash',
        note: 'Partial payment'
      };
      const mockPayment = {
        id: 1,
        ...paymentData,
        balanceAmount: 0,
        totalAmount: 1000,
        date: new Date()
      };

      req.body = paymentData;
      mockPrisma.payment.create.mockResolvedValue(mockPayment);

      await billingController.recordPayment(req as Request, res as Response);

      expect(mockPrisma.payment.create).toHaveBeenCalledWith({
        data: {
          patientId: 1,
          ipdId: 1,
          paidAmount: 1000,
          balanceAmount: 0,
          totalAmount: 1000,
          paymentMode: 'Cash',
          note: 'Partial payment',
          date: expect.any(Date)
        }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockPayment
      });
    });

    it('should handle payment recording errors', async () => {
      req.body = { patientId: 1, paidAmount: 1000 };
      mockPrisma.payment.create.mockRejectedValue(new Error('Payment failed'));

      await billingController.recordPayment(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to record payment'
      });
    });
  });
});