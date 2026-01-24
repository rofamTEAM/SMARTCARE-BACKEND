import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { getVehicles, createVehicle, getCalls, createCall } from '../controllers/ambulance.controller';

jest.mock('@prisma/client');

const mockPrisma = {
  vehicles: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
  ambulanceCall: {
    findMany: jest.fn(),
    create: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Ambulance Controller', () => {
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

  describe('getVehicles', () => {
    it('should return vehicles successfully', async () => {
      const mockVehicles = [{ id: 1, vehicleNo: 'AMB001' }];
      mockPrisma.vehicles.findMany.mockResolvedValue(mockVehicles);

      await getVehicles(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockVehicles,
      });
    });

    it('should handle errors', async () => {
      mockPrisma.vehicles.findMany.mockRejectedValue(new Error('DB Error'));

      await getVehicles(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch vehicles',
      });
    });
  });

  describe('createVehicle', () => {
    it('should create vehicle successfully', async () => {
      const mockVehicle = { id: 1, vehicleNo: 'AMB001' };
      req.body = { vehicleNo: 'AMB001' };
      mockPrisma.vehicles.create.mockResolvedValue(mockVehicle);

      await createVehicle(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockVehicle,
      });
    });

    it('should handle creation errors', async () => {
      req.body = { vehicleNo: 'AMB001' };
      mockPrisma.vehicles.create.mockRejectedValue(new Error('Creation failed'));

      await createVehicle(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create vehicle',
      });
    });
  });

  describe('getCalls', () => {
    it('should return calls successfully', async () => {
      const mockCalls = [{ id: 1, billNo: 'CALL001' }];
      mockPrisma.ambulanceCall.findMany.mockResolvedValue(mockCalls);

      await getCalls(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCalls,
      });
    });
  });

  describe('createCall', () => {
    it('should create call successfully', async () => {
      const mockCall = { id: 1, billNo: 'CALL001' };
      req.body = { billNo: 'CALL001' };
      req.user = { id: 1 };
      mockPrisma.ambulanceCall.create.mockResolvedValue(mockCall);

      await createCall(req as Request, res as Response);

      expect(mockPrisma.ambulanceCall.create).toHaveBeenCalledWith({
        data: { billNo: 'CALL001', generatedBy: 1 },
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCall,
      });
    });
  });
});