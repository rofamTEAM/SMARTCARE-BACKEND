import { Request, Response } from 'express';
import rbacService from '../services/rbac.service';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';

/**
 * Check if user has permission for an action
 */
export const checkPermission = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, feature, action } = req.body;

    if (!userId || !feature || !action) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, feature, action'
      } as ApiResponse);
      return;
    }

    const hasPermission = await rbacService.checkPermission(
      userId,
      feature,
      action as 'view' | 'create' | 'edit' | 'delete' | 'approve'
    );

    res.json({
      success: true,
      data: { hasPermission }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking permission',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Check if user can access a specific step
 */
export const checkStepAccess = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, feature, step } = req.body;

    if (!userId || !feature || !step) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, feature, step'
      } as ApiResponse);
      return;
    }

    const hasAccess = await rbacService.checkStepAccess(userId, feature, step);

    res.json({
      success: true,
      data: { hasAccess }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking step access',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get user's permissions for a feature
 */
export const getUserFeaturePermissions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, feature } = req.params;

    if (!userId || !feature) {
      res.status(400).json({
        success: false,
        message: 'Missing required parameters: userId, feature'
      } as ApiResponse);
      return;
    }

    const permissions = await rbacService.getUserFeaturePermissions(
      parseInt(userId),
      feature
    );

    res.json({
      success: true,
      data: { permissions }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting user permissions',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Grant access to user for a feature/step
 */
export const grantAccess = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, feature, step, reason } = req.body;
    const grantedBy = (req as any).user?.id;

    if (!userId || !feature || !grantedBy) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, feature'
      } as ApiResponse);
      return;
    }

    // Verify requester is SUPER_ADMIN
    const requester = await prisma.users.findUnique({
      where: { id: grantedBy }
    });

    if (requester?.role !== 'SUPER_ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Only SUPER_ADMIN can grant access'
      } as ApiResponse);
      return;
    }

    const access = await rbacService.grantAccess(
      userId,
      feature,
      step || null,
      grantedBy,
      reason
    );

    res.json({
      success: true,
      message: 'Access granted successfully',
      data: { access }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error granting access',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Revoke access from user for a feature/step
 */
export const revokeAccess = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, feature, step, reason } = req.body;
    const revokedBy = (req as any).user?.id;

    if (!userId || !feature || !revokedBy) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: userId, feature'
      } as ApiResponse);
      return;
    }

    // Verify requester is SUPER_ADMIN
    const requester = await prisma.users.findUnique({
      where: { id: revokedBy }
    });

    if (requester?.role !== 'SUPER_ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Only SUPER_ADMIN can revoke access'
      } as ApiResponse);
      return;
    }

    const access = await rbacService.revokeAccess(
      userId,
      feature,
      step || null,
      reason
    );

    res.json({
      success: true,
      message: 'Access revoked successfully',
      data: { access }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error revoking access',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Update role permissions (SUPER_ADMIN only)
 */
export const updateRolePermission = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, feature, permissions } = req.body;
    const updatedBy = (req as any).user?.id;

    if (!role || !feature || !updatedBy) {
      res.status(400).json({
        success: false,
        message: 'Missing required fields: role, feature'
      } as ApiResponse);
      return;
    }

    // Verify requester is SUPER_ADMIN
    const requester = await prisma.users.findUnique({
      where: { id: updatedBy }
    });

    if (requester?.role !== 'SUPER_ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Only SUPER_ADMIN can update role permissions'
      } as ApiResponse);
      return;
    }

    const updatedPermission = await rbacService.updateRolePermission(
      role,
      feature,
      permissions,
      updatedBy
    );

    res.json({
      success: true,
      message: 'Role permission updated successfully',
      data: { permission: updatedPermission }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating role permission',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get all features for a module
 */
export const getModuleFeatures = async (req: Request, res: Response): Promise<void> => {
  try {
    const { module } = req.params;

    if (!module) {
      res.status(400).json({
        success: false,
        message: 'Missing required parameter: module'
      } as ApiResponse);
      return;
    }

    const features = await rbacService.getModuleFeatures(module);

    res.json({
      success: true,
      data: { features }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting module features',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get all user accesses
 */
export const getUserAccesses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!userId) {
      res.status(400).json({
        success: false,
        message: 'Missing required parameter: userId'
      } as ApiResponse);
      return;
    }

    const accesses = await rbacService.getUserAccesses(parseInt(userId));

    res.json({
      success: true,
      data: { accesses }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting user accesses',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get all role permissions
 */
export const getRolePermissions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = req.params;

    if (!role) {
      res.status(400).json({
        success: false,
        message: 'Missing required parameter: role'
      } as ApiResponse);
      return;
    }

    const permissions = await rbacService.getRolePermissions(role);

    res.json({
      success: true,
      data: { permissions }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting role permissions',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get users with specific access
 */
export const getUsersWithAccess = async (req: Request, res: Response): Promise<void> => {
  try {
    const { feature, step } = req.query;

    if (!feature) {
      res.status(400).json({
        success: false,
        message: 'Missing required parameter: feature'
      } as ApiResponse);
      return;
    }

    const users = await rbacService.getUsersWithAccess(
      feature as string,
      step as string | undefined
    );

    res.json({
      success: true,
      data: { users }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting users with access',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get all features
 */
export const getAllFeatures = async (req: Request, res: Response): Promise<void> => {
  try {
    const features = await (prisma as any).feature_definitions.findMany({
      where: { is_active: true }
    });

    res.json({
      success: true,
      data: { features }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting features',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

/**
 * Get dashboard access summary for SUPER_ADMIN
 */
export const getDashboardAccessSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const adminId = (req as any).user?.id;

    // Verify requester is SUPER_ADMIN
    const requester = await prisma.users.findUnique({
      where: { id: adminId }
    });

    if (requester?.role !== 'SUPER_ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Only SUPER_ADMIN can access this'
      } as ApiResponse);
      return;
    }

    // Get all roles
    const roles = ['SUPER_ADMIN', 'DOCTOR', 'RECEPTIONIST', 'USER'];
    const modules = ['appointments', 'receptionist', 'doctor', 'user'];

    const summary: any = {};

    for (const module of modules) {
      summary[module] = {};
      const features = await rbacService.getModuleFeatures(module);

      for (const feature of features) {
        summary[module][feature.name] = {};

        for (const role of roles) {
          const permissions = await (prisma as any).role_permissions.findUnique({
            where: {
              role_feature: {
                role,
                feature: feature.name
              }
            }
          });

          summary[module][feature.name][role] = permissions || {
            can_view: false,
            can_create: false,
            can_edit: false,
            can_delete: false,
            can_approve: false
          };
        }
      }
    }

    res.json({
      success: true,
      data: { summary }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting dashboard access summary',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};
