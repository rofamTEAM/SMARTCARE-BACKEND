import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import websocketService from '../services/websocket.service';

const prisma = new PrismaClient();

export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.users.findMany({ orderBy: { id: 'desc' } });
    res.json({ success: true, data: { users } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

export const getUserById = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.users.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    res.json({ success: true, data: { user } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch user' });
  }
};

export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('[USER CONTROLLER] Create user request received');
    console.log('[USER CONTROLLER] Request user:', req.user);
    console.log('[USER CONTROLLER] Request body:', req.body);
    
    // Extract fields - handle both roleEnum and role_enum (snake_case from apiClient conversion)
    const { password, name, email, roleEnum, role_enum, ...rest } = req.body;
    
    // Validate required fields
    if (!email || !password || !name) {
      console.error('[USER CONTROLLER] Missing required fields:', { email: !!email, password: !!password, name: !!name });
      res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: email, password, name' 
      });
      return;
    }
    
    // Hash password
    const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;
    
    // Map roleEnum to role field (handle both camelCase and snake_case)
    // Normalize role to uppercase
    const role = (roleEnum || role_enum || 'USER').toUpperCase();
    
    console.log('[USER CONTROLLER] Creating user with:', { email, name, role });
    
    // Create user with required fields
    const user = await prisma.users.create({
      data: {
        username: email, // Use email as username
        email: email, // Explicitly set email field
        name: name, // Explicitly set name field
        password: hashedPassword,
        role: role,
        childs: '', // Default empty string
        verificationCode: '', // Default empty string
        ...rest
      }
    });
    
    console.log('[USER CONTROLLER] User created successfully:', user.id);
    
    // Broadcast user creation event via WebSocket
    websocketService.broadcastUserCreated({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    });
    
    res.status(201).json({ 
      success: true, 
      message: 'User created successfully', 
      data: { user } 
    });
  } catch (error) {
    console.error('[USER CONTROLLER] Create user error:', error);
    if (error instanceof Error) {
      console.error('[USER CONTROLLER] Error message:', error.message);
      console.error('[USER CONTROLLER] Error stack:', error.stack);
    }
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create user', 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { password, ...rest } = req.body;
    const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;
    const user = await prisma.users.update({
      where: { id: parseInt(req.params.id) },
      data: { ...rest, ...(hashedPassword && { password: hashedPassword }) }
    });
    res.json({ success: true, message: 'User updated successfully', data: { user } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user' });
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.users.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};

export const activateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.users.update({
      where: { id: parseInt(req.params.id) },
      data: { isActive: 'yes' }
    });
    res.json({ success: true, message: 'User activated successfully', data: { user } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to activate user' });
  }
};

export const deactivateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.users.update({
      where: { id: parseInt(req.params.id) },
      data: { isActive: 'no' }
    });
    res.json({ success: true, message: 'User deactivated successfully', data: { user } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to deactivate user' });
  }
};

export const getUsersByRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await prisma.users.findMany({
      where: { role: req.params.role },
      orderBy: { id: 'desc' }
    });
    res.json({ success: true, data: { users } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users by role' });
  }
};
