import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as authController from '../controllers/auth.controller';

jest.mock('@prisma/client');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

const mockPrisma = {
  users: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
};

(PrismaClient as jest.Mock).mockImplementation(() => mockPrisma);

describe('Auth Controller', () => {
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    req = { body: {} };
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('POST /auth/register', () => {
    it('should register new user successfully', async () => {
      const userData = {
        username: 'testuser',
        password: 'password123',
        role: 'admin'
      };
      const hashedPassword = 'hashedPassword123';
      const mockUser = {
        id: 1,
        username: 'testuser',
        role: 'admin',
        password: hashedPassword
      };

      req.body = userData;
      mockPrisma.users.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      mockPrisma.users.create.mockResolvedValue(mockUser);

      await authController.register(req as Request, res as Response);

      expect(mockPrisma.users.findUnique).toHaveBeenCalledWith({
        where: { username: 'testuser' }
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockPrisma.users.create).toHaveBeenCalledWith({
        data: {
          username: 'testuser',
          password: hashedPassword,
          role: 'admin',
          userId: 0,
          childs: '',
          verificationCode: ''
        }
      });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'User registered successfully',
        data: {
          id: 1,
          username: 'testuser',
          role: 'admin'
        }
      });
    });

    it('should return error if user already exists', async () => {
      req.body = { username: 'existinguser', password: 'password123' };
      mockPrisma.users.findUnique.mockResolvedValue({ id: 1, username: 'existinguser' });

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'User already exists'
      });
    });
  });

  describe('POST /auth/login', () => {
    it('should login user successfully', async () => {
      const loginData = {
        username: 'testuser',
        password: 'password123'
      };
      const mockUser = {
        id: 1,
        username: 'testuser',
        password: 'hashedPassword123',
        role: 'admin'
      };
      const mockToken = 'jwt.token.here';

      req.body = loginData;
      mockPrisma.users.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (jwt.sign as jest.Mock).mockReturnValue(mockToken);

      await authController.login(req as Request, res as Response);

      expect(mockPrisma.users.findUnique).toHaveBeenCalledWith({
        where: { username: 'testuser' }
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword123');
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: 1, username: 'testuser', role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: 1,
            username: 'testuser',
            role: 'admin'
          },
          token: mockToken
        }
      });
    });

    it('should return error for invalid credentials', async () => {
      req.body = { username: 'testuser', password: 'wrongpassword' };
      mockPrisma.users.findUnique.mockResolvedValue(null);

      await authController.login(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid credentials'
      });
    });

    it('should return error for wrong password', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        password: 'hashedPassword123',
        role: 'admin'
      };

      req.body = { username: 'testuser', password: 'wrongpassword' };
      mockPrisma.users.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await authController.login(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'Invalid credentials'
      });
    });
  });

  describe('GET /auth/me', () => {
    it('should return current user', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        role: 'admin'
      };

      req.user = mockUser;

      await authController.getCurrentUser(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockUser
      });
    });

    it('should handle missing user', async () => {
      req.user = undefined;

      await authController.getCurrentUser(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: 'User not found'
      });
    });
  });
});