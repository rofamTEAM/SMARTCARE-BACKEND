import { Response, NextFunction } from 'express';
import { AuthRequest, ApiResponse } from '../types';

const adminAuth = (req: AuthRequest, res: Response<ApiResponse>, next: NextFunction) => {
  const adminRoles = ['SUPER_ADMIN', 'ADMIN'];
  
  if (!adminRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  
  next();
};

export default adminAuth;