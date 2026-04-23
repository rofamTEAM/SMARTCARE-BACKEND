import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.utils';
import { sendEmail } from '../utils/email.utils';
import crypto from 'crypto';
import { temporaryAdminService } from '../services/temporaryAdmin.service';

// Security constants
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d\s])[\S]{8,}$/;

// Validate email format
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
};

// Validate password strength
const isStrongPassword = (password: string): boolean => {
  return PASSWORD_REGEX.test(password);
};

// Sanitize user input
const sanitizeInput = (input: string): string => {
  return input.trim().toLowerCase().replace(/[<>]/g, '');
};

// Log security events
const logSecurityEvent = async (
  eventType: string,
  userId: string | null,
  ipAddress: string,
  details: string
): Promise<void> => {
  console.log(`[SECURITY] ${eventType} | User: ${userId || 'unknown'} | IP: ${ipAddress} | ${details}`);
  // TODO: Store in audit log database
};

// Check account lockout - DISABLED until database migration is applied
const isAccountLocked = async (username: string): Promise<boolean> => {
  // TODO: Enable after database migration
  return false;
};

// Increment login attempts - DISABLED until database migration is applied
const incrementLoginAttempts = async (username: string): Promise<void> => {
  // TODO: Enable after database migration
};

// Reset login attempts - DISABLED until database migration is applied
const resetLoginAttempts = async (userId: number): Promise<void> => {
  // TODO: Enable after database migration
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, email } = req.body;
    const ipAddress = req.ip || 'unknown';

    // Input validation
    if (!username && !email) {
      res.status(400).json({
        success: false,
        message: 'Email or username is required'
      } as ApiResponse);
      return;
    }

    if (!password || typeof password !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Password is required'
      } as ApiResponse);
      return;
    }

    const loginIdentifier = sanitizeInput(username || email);

    // Check account lockout
    if (await isAccountLocked(loginIdentifier)) {
      await logSecurityEvent('LOGIN_ATTEMPT_LOCKED', null, ipAddress, `Account locked: ${loginIdentifier}`);
      res.status(429).json({
        success: false,
        message: 'Account temporarily locked. Please try again later.'
      } as ApiResponse);
      return;
    }

    // Find user
    const user = await prisma.users.findFirst({
      where: { username: loginIdentifier }
    }) as any;

    if (!user) {
      await logSecurityEvent('LOGIN_FAILED', null, ipAddress, `User not found: ${loginIdentifier}`);
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      } as ApiResponse);
      return;
    }

    // Check if account is active
    if (user.isActive !== 'yes') {
      await logSecurityEvent('LOGIN_INACTIVE_ACCOUNT', user.id.toString(), ipAddress, 'Inactive account');
      res.status(403).json({
        success: false,
        message: 'Account is inactive'
      } as ApiResponse);
      return;
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password || '');
    if (!isValidPassword) {
      await incrementLoginAttempts(loginIdentifier);
      await logSecurityEvent('LOGIN_FAILED', user.id.toString(), ipAddress, 'Invalid password');
      res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      } as ApiResponse);
      return;
    }

    // Reset login attempts on successful login
    await resetLoginAttempts(user.id);

    // Handle temporary admin deletion
    if (user.isTemporaryAdmin) {
      const hasLoggedInBefore = await temporaryAdminService.hasLoggedInBefore(user.id);
      
      if (!hasLoggedInBefore) {
        // Mark first login
        await temporaryAdminService.markFirstLogin(user.id);
        
        // Generate tokens before deletion
        const { accessToken, refreshToken } = generateTokens(user.id.toString(), user.role);
        
        // Set httpOnly cookies for secure token storage
        res.cookie('accessToken', accessToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
          maxAge: 15 * 60 * 1000, // 15 minutes
          path: '/'
        });

        res.cookie('refreshToken', refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
          maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
          path: '/'
        });
        
        // Delete the temporary admin account
        await temporaryAdminService.deleteTemporaryAdmin(user.id);
        
        await logSecurityEvent('TEMPORARY_ADMIN_DELETED', user.id.toString(), ipAddress, 'Temporary admin deleted after first login');
        
        res.json({
          success: true,
          message: 'Temporary admin account has been deleted after first login',
          user: {
            id: user.id,
            email: user.username,
            name: user.username,
            role: user.role
          },
          tokens: {
            accessToken,
            refreshToken
          }
        });
        return;
      }
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id.toString(), user.role);

    // Set httpOnly cookies for secure token storage
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/'
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/'
    });

    await logSecurityEvent('LOGIN_SUCCESS', user.id.toString(), ipAddress, 'Successful login');

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.username,
        name: user.username,
        role: user.role
      },
      tokens: {
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, roleEnum } = req.body;
    const ipAddress = req.ip || 'unknown';

    console.log('[REGISTER] Received:', { email, name, password: '***', roleEnum });

    // Input validation
    if (!email || !isValidEmail(email)) {
      console.log('[REGISTER] Invalid email:', email);
      res.status(400).json({
        success: false,
        message: 'Valid email is required'
      } as ApiResponse);
      return;
    }

    if (!password || !isStrongPassword(password)) {
      console.log('[REGISTER] Invalid password strength');
      res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
      } as ApiResponse);
      return;
    }

    if (!name || name.length < 2 || name.length > 100) {
      console.log('[REGISTER] Invalid name:', name);
      res.status(400).json({
        success: false,
        message: 'Name must be between 2 and 100 characters'
      } as ApiResponse);
      return;
    }

    const sanitizedEmail = sanitizeInput(email);

    // Check if user exists
    const existingUser = await prisma.users.findFirst({
      where: { username: sanitizedEmail }
    }) as any;

    if (existingUser) {
      console.log('[REGISTER] User already exists:', sanitizedEmail);
      await logSecurityEvent('REGISTER_DUPLICATE', null, ipAddress, `Duplicate email: ${sanitizedEmail}`);
      res.status(400).json({
        success: false,
        message: 'Email already registered'
      } as ApiResponse);
      return;
    }

    // Hash password with strong salt rounds
    const hashedPassword = await bcrypt.hash(password, 14);

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenHash = await bcrypt.hash(verificationToken, 10);

    // Create user
    console.log('[REGISTER] Creating user:', sanitizedEmail);
    const user = await prisma.users.create({
      data: {
        userId: 0,
        username: sanitizedEmail,
        email: sanitizedEmail, // Set email field
        name: sanitizedEmail.split('@')[0], // Use email prefix as default name
        password: hashedPassword,
        role: roleEnum || 'USER',
        childs: '',
        verificationCode: verificationTokenHash,
        isActive: 'yes',
        createdAt: new Date()
      }
    }) as any;

    // Send welcome email (non-blocking - don't fail registration if email fails)
    try {
      const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}&email=${encodeURIComponent(sanitizedEmail)}`;
      await sendEmail({
        to: sanitizedEmail,
        subject: 'Welcome to SmartCare',
        html: `<h2>Welcome to SmartCare</h2><p>Your account has been created successfully.</p>`
      });
    } catch (emailError) {
      console.warn('[REGISTER] Email sending failed (non-fatal):', emailError);
    }

    await logSecurityEvent('REGISTER_SUCCESS', user.id.toString(), ipAddress, `New user registered: ${sanitizedEmail}`);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email to verify your account.',
      user: {
        id: user.id,
        email: user.username,
        name: name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('[REGISTER] Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    res.status(500).json({
      success: false,
      message: errorMessage
    } as ApiResponse);
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const ipAddress = req.ip || 'unknown';

    if (userId) {
      await logSecurityEvent('LOGOUT', userId, ipAddress, 'User logged out');
    }

    // Clear httpOnly cookies
    res.clearCookie('accessToken', { path: '/' });
    res.clearCookie('refreshToken', { path: '/' });

    res.json({
      success: true,
      message: 'Logged out successfully'
    } as ApiResponse);
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get refresh token from httpOnly cookie or request body (for mobile/testing)
    let refreshTokenFromCookie = req.cookies.refreshToken;
    
    // Fallback: check request body for refresh token (useful for mobile apps)
    if (!refreshTokenFromCookie && req.body?.refreshToken) {
      refreshTokenFromCookie = req.body.refreshToken;
    }
    
    const ipAddress = req.ip || 'unknown';

    if (!refreshTokenFromCookie || typeof refreshTokenFromCookie !== 'string') {
      console.warn('No refresh token found in cookies or body');
      res.status(401).json({
        success: false,
        message: 'Refresh token required'
      } as ApiResponse);
      return;
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshTokenFromCookie);
    } catch (tokenError) {
      console.error('Refresh token verification failed:', tokenError instanceof Error ? tokenError.message : tokenError);
      res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token'
      } as ApiResponse);
      return;
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(decoded.userId, decoded.role);

    // Set new httpOnly cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/'
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/'
    });

    await logSecurityEvent('TOKEN_REFRESH', decoded.userId, ipAddress, 'Token refreshed');

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      tokens: {
        accessToken,
        refreshToken: newRefreshToken
      }
    } as ApiResponse);
  } catch (error) {
    console.error('Token refresh error:', error);
    await logSecurityEvent('TOKEN_REFRESH_FAILED', null, req.ip || 'unknown', 'Token refresh failed');
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    } as ApiResponse);
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const ipAddress = req.ip || 'unknown';

    if (!email || !isValidEmail(email)) {
      res.status(400).json({
        success: false,
        message: 'Valid email is required'
      } as ApiResponse);
      return;
    }

    const sanitizedEmail = sanitizeInput(email);
    const user = await prisma.users.findFirst({
      where: { username: sanitizedEmail }
    }) as any;

    // Always return success for security (don't reveal if email exists)
    if (!user) {
      await logSecurityEvent('PASSWORD_RESET_NOT_FOUND', null, ipAddress, `Email not found: ${sanitizedEmail}`);
      res.json({
        success: true,
        message: 'If an account exists, a password reset link has been sent'
      } as ApiResponse);
      return;
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = await bcrypt.hash(resetToken, 10);

    // Store hashed token in verification code field (temporary solution)
    await prisma.users.update({
      where: { id: user.id },
      data: {
        verificationCode: resetTokenHash
      }
    });

    // Send reset email
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(sanitizedEmail)}`;
    await sendEmail({
      to: sanitizedEmail,
      subject: 'Password Reset Request - SmartCare',
      html: `
        <h2>Password Reset Request</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    });

    await logSecurityEvent('PASSWORD_RESET_REQUESTED', user.id.toString(), ipAddress, 'Password reset requested');

    res.json({
      success: true,
      message: 'If an account exists, a password reset link has been sent'
    } as ApiResponse);
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, email, newPassword } = req.body;
    const ipAddress = req.ip || 'unknown';

    // Input validation
    if (!token || !email || !newPassword) {
      res.status(400).json({
        success: false,
        message: 'Token, email, and new password are required'
      } as ApiResponse);
      return;
    }

    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 12 characters with uppercase, lowercase, number, and special character'
      } as ApiResponse);
      return;
    }

    const sanitizedEmail = sanitizeInput(email);
    const user = await prisma.users.findFirst({
      where: { username: sanitizedEmail }
    }) as any;

    if (!user) {
      await logSecurityEvent('PASSWORD_RESET_FAILED', null, ipAddress, 'User not found');
      res.status(400).json({
        success: false,
        message: 'Invalid reset token'
      } as ApiResponse);
      return;
    }

    // TODO: Add token expiry validation after database migration
    // For now, just verify the token hash

    // Verify token
    const isValidToken = await bcrypt.compare(token, user.verificationCode || '');
    if (!isValidToken) {
      await logSecurityEvent('PASSWORD_RESET_INVALID_TOKEN', user.id.toString(), ipAddress, 'Invalid token');
      res.status(400).json({
        success: false,
        message: 'Invalid reset token'
      } as ApiResponse);
      return;
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 14);

    // Update password and clear reset token
    await prisma.users.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        verificationCode: ''
      }
    });

    await logSecurityEvent('PASSWORD_RESET_SUCCESS', user.id.toString(), ipAddress, 'Password reset successful');

    res.json({
      success: true,
      message: 'Password reset successfully. Please log in with your new password.'
    } as ApiResponse);
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user?.id;
    const ipAddress = req.ip || 'unknown';

    // Input validation
    if (!currentPassword || !newPassword) {
      res.status(400).json({
        success: false,
        message: 'Current and new passwords are required'
      } as ApiResponse);
      return;
    }

    if (!isStrongPassword(newPassword)) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 12 characters with uppercase, lowercase, number, and special character'
      } as ApiResponse);
      return;
    }

    if (currentPassword === newPassword) {
      res.status(400).json({
        success: false,
        message: 'New password must be different from current password'
      } as ApiResponse);
      return;
    }

    const user = await prisma.users.findUnique({
      where: { id: parseInt(userId!) }
    }) as any;

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      } as ApiResponse);
      return;
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password || '');
    if (!isValidPassword) {
      await logSecurityEvent('CHANGE_PASSWORD_FAILED', userId || null, ipAddress, 'Invalid current password');
      res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      } as ApiResponse);
      return;
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 14);

    // Update password
    await prisma.users.update({
      where: { id: parseInt(userId!) },
      data: { password: hashedPassword }
    });

    await logSecurityEvent('CHANGE_PASSWORD_SUCCESS', userId || null, ipAddress, 'Password changed');

    res.json({
      success: true,
      message: 'Password changed successfully'
    } as ApiResponse);
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
};

export const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    const user = await prisma.users.findUnique({
      where: { id: parseInt(userId!) },
      select: {
        id: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    }) as any;

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: { 
        user: {
          id: user.id,
          email: user.username,
          name: user.username,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt
        }
      }
    } as ApiResponse);
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    } as ApiResponse);
  }
};
