import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as bloodBankController from '../controllers/blood-bank.controller';
import * as frontOfficeController from '../controllers/front-office.controller';
import * as inventoryController from '../controllers/inventory.controller';

jest.mock('@prisma/client');

const mockPrisma = {
  bloodBankStatus: { findMany: jest.fn() },
  bloodDonor: { findMany: jest.fn(), create: jest.fn() },
  bloodIssue: { findMany: jest.fn(), create: jest.fn() },
  visitorsBook: { findMany: jest.fn(), create: jest.fn() },
  generalCalls: { findMany: jest.fn(), create: jest.fn() },
  complaint: { findMany: jest.fn(), create: jest.fn() },
  enquiry: { findMany: jest.fn(), create: jest.fn() },
  item: { findMany: jest.fn(), create: jest.fn() },
  itemStock: { findMany: jest.fn(), create: jest.fn() },
  itemSupplier: { findMany: jest.fn(), create: jest.fn() },
  itemIssue: { findMany: jest.fn(), create: jest.fn() },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Additional Controllers Integration Tests', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = { query: {}, params: {}, body: {}, user: { id: 1 } };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('Blood Bank Controller', () => {
    it('GET /blood-bank/status should return blood bank status', async () => {
      const mockStatus = [{ id: 1, bloodGroup: 'O+', status: 'Available' }];
      mockPrisma.bloodBankStatus.findMany.mockResolvedValue(mockStatus);

      await bloodBankController.getBloodBankStatus(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockStatus
      });
    });

    it('POST /blood-bank/donors should create donor', async () => {
      const donorData = {
        donorName: 'John Doe',
        bloodGroup: 'O+',
        contactNo: '1234567890'
      };
      const mockDonor = { id: 1, ...donorData };

      req.body = donorData;
      mockPrisma.bloodDonor.create.mockResolvedValue(mockDonor);

      await bloodBankController.createDonor(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockDonor
      });
    });

    it('POST /blood-bank/issues should issue blood', async () => {
      const issueData = {
        billNo: 'BB001',
        recieveTo: 'Patient Name',
        bloodGroup: 'O+',
        amount: 500
      };
      const mockIssue = { id: 1, ...issueData, generatedBy: 1 };

      req.body = issueData;
      mockPrisma.bloodIssue.create.mockResolvedValue(mockIssue);

      await bloodBankController.issueBlood(req as Request, res as Response);

      expect(mockPrisma.bloodIssue.create).toHaveBeenCalledWith({
        data: { ...issueData, generatedBy: 1 }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockIssue
      });
    });
  });

  describe('Front Office Controller', () => {
    it('GET /front-office/visitors should return visitors', async () => {
      const mockVisitors = [{ id: 1, name: 'John Visitor', purpose: 'Meeting' }];
      mockPrisma.visitorsBook.findMany.mockResolvedValue(mockVisitors);

      await frontOfficeController.getVisitors(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockVisitors
      });
    });

    it('POST /front-office/visitors should add visitor', async () => {
      const visitorData = {
        name: 'John Visitor',
        contact: '1234567890',
        purpose: 'Meeting'
      };
      const mockVisitor = { id: 1, ...visitorData };

      req.body = visitorData;
      mockPrisma.visitorsBook.create.mockResolvedValue(mockVisitor);

      await frontOfficeController.addVisitor(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockVisitor
      });
    });

    it('POST /front-office/complaints should create complaint', async () => {
      const complaintData = {
        complaintType: 'Service',
        name: 'John Doe',
        description: 'Poor service'
      };
      const mockComplaint = { id: 1, ...complaintData };

      req.body = complaintData;
      mockPrisma.complaint.create.mockResolvedValue(mockComplaint);

      await frontOfficeController.createComplaint(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockComplaint
      });
    });
  });

  describe('Inventory Controller', () => {
    it('GET /inventory/items should return items', async () => {
      const mockItems = [{ id: 1, name: 'Medical Equipment', quantity: 10 }];
      mockPrisma.item.findMany.mockResolvedValue(mockItems);

      await inventoryController.getItems(req as Request, res as Response);

      expect(mockPrisma.item.findMany).toHaveBeenCalledWith({
        include: { category: true }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockItems
      });
    });

    it('POST /inventory/items should create item', async () => {
      const itemData = {
        name: 'Medical Equipment',
        itemCategoryId: 1,
        quantity: 10
      };
      const mockItem = { id: 1, ...itemData };

      req.body = itemData;
      mockPrisma.item.create.mockResolvedValue(mockItem);

      await inventoryController.createItem(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockItem
      });
    });

    it('POST /inventory/stock should add stock', async () => {
      const stockData = {
        itemId: 1,
        quantity: 50,
        purchasePrice: '100'
      };
      const mockStock = { id: 1, ...stockData };

      req.body = stockData;
      mockPrisma.itemStock.create.mockResolvedValue(mockStock);

      await inventoryController.addStock(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockStock
      });
    });

    it('POST /inventory/issues should issue item', async () => {
      const issueData = {
        itemId: 1,
        quantity: 5,
        issueTo: 'Department'
      };
      const mockIssue = { id: 1, ...issueData };

      req.body = issueData;
      mockPrisma.itemIssue.create.mockResolvedValue(mockIssue);

      await inventoryController.issueItem(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockIssue
      });
    });
  });

  describe('Error Handling Tests', () => {
    it('should handle database connection errors', async () => {
      mockPrisma.bloodBankStatus.findMany.mockRejectedValue(new Error('Connection failed'));

      await bloodBankController.getBloodBankStatus(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to fetch blood bank status'
      });
    });

    it('should handle validation errors', async () => {
      mockPrisma.bloodDonor.create.mockRejectedValue(new Error('Validation failed'));

      req.body = { donorName: '' }; // Invalid data
      await bloodBankController.createDonor(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Failed to create donor'
      });
    });
  });
});