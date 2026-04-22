import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiResponse } from '../types/api.types';

interface JwtPayload {
  userId: string;
  role: string;
  iat: number;
  exp: number;
  iss: string;
  aud: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: string;
      };
    }
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.header('Authorization');

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Access token required' } as ApiResponse);
    return;
  }

  const token = authHeader.substring(7);

  try {
    // JWT is stateless — verify signature only, no DB lookup needed
    const decoded = jwt.verify(token, process.env.JWT_SECRET!, {
      algorithms: ['HS512'],
      issuer: 'smartcare-auth',
      audience: 'smartcare-api',
    }) as JwtPayload;

    req.user = { id: decoded.userId, role: decoded.role };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({ success: false, message: 'Token expired' } as ApiResponse);
      return;
    }
    res.status(401).json({ success: false, message: 'Invalid token' } as ApiResponse);
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required'
      } as ApiResponse);
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      } as ApiResponse);
      return;
    }

    next();
  };
};