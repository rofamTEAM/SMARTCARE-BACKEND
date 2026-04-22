import prisma from '../utils/prisma';

export interface PermissionCheck {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove: boolean;
}

export interface FeatureAccess {
  feature: string;
  step?: string;
  isAllowed: boolean;
  reason?: string;
}

class RBACService {
  /**
   * Check if a user has permission for a specific action on a feature
   */
  async checkPermission(
    userId: number,
    feature: string,
    action: 'view' | 'create' | 'edit' | 'delete' | 'approve'
  ): Promise<boolean> {
    try {
      // Get user role
      const user = await prisma.users.findUnique({
        where: { id: userId }
      });

      if (!user) return false;

      // Check user-specific access first (overrides role permissions)
      const userAccess = await (prisma as any).user_feature_access.findUnique({
        where: {
          user_feature_access_user_id_feature_step_key: {
            user_id: userId,
            feature,
            step: null
          }
        }
      });

      // If user-specific access exists, use it
      if (userAccess) {
        return userAccess.is_allowed;
      }

      // Fall back to role-based permissions
      const rolePermission = await (prisma as any).role_permissions.findUnique({
        where: {
          role_permissions_role_feature_key: {
            role: user.role,
            feature
          }
        }
      });

      if (!rolePermission) return false;

      const actionMap = {
        view: rolePermission.can_view,
        create: rolePermission.can_create,
        edit: rolePermission.can_edit,
        delete: rolePermission.can_delete,
        approve: rolePermission.can_approve
      };

      return actionMap[action];
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  }

  /**
   * Check if a user can access a specific step in a feature
   */
  async checkStepAccess(
    userId: number,
    feature: string,
    step: string
  ): Promise<boolean> {
    try {
      const access = await (prisma as any).user_feature_access.findUnique({
        where: {
          user_feature_access_user_id_feature_step_key: {
            user_id: userId,
            feature,
            step
          }
        }
      });

      if (access) {
        return access.is_allowed;
      }

      // If no specific step access, check feature-level access
      return this.checkPermission(userId, feature, 'view');
    } catch (error) {
      console.error('Error checking step access:', error);
      return false;
    }
  }

  /**
   * Get all permissions for a user on a feature
   */
  async getUserFeaturePermissions(
    userId: number,
    feature: string
  ): Promise<PermissionCheck> {
    try {
      const user = await prisma.users.findUnique({
        where: { id: userId }
      });

      if (!user) {
        return {
          canView: false,
          canCreate: false,
          canEdit: false,
          canDelete: false,
          canApprove: false
        };
      }

      // Check user-specific access first
      const userAccess = await (prisma as any).user_feature_access.findUnique({
        where: {
          user_feature_access_user_id_feature_step_key: {
            user_id: userId,
            feature,
            step: null
          }
        }
      });

      if (userAccess && !userAccess.is_allowed) {
        return {
          canView: false,
          canCreate: false,
          canEdit: false,
          canDelete: false,
          canApprove: false
        };
      }

      // Get role permissions
      const rolePermission = await (prisma as any).role_permissions.findUnique({
        where: {
          role_permissions_role_feature_key: {
            role: user.role,
            feature
          }
        }
      });

      if (!rolePermission) {
        return {
          canView: false,
          canCreate: false,
          canEdit: false,
          canDelete: false,
          canApprove: false
        };
      }

      return {
        canView: rolePermission.can_view,
        canCreate: rolePermission.can_create,
        canEdit: rolePermission.can_edit,
        canDelete: rolePermission.can_delete,
        canApprove: rolePermission.can_approve
      };
    } catch (error) {
      console.error('Error getting user feature permissions:', error);
      return {
        canView: false,
        canCreate: false,
        canEdit: false,
        canDelete: false,
        canApprove: false
      };
    }
  }

  /**
   * Grant access to a user for a feature/step
   */
  async grantAccess(
    userId: number,
    feature: string,
    step: string | null,
    grantedBy: number,
    reason?: string
  ): Promise<FeatureAccess> {
    try {
      const access = await (prisma as any).user_feature_access.upsert({
        where: {
          user_feature_access_user_id_feature_step_key: {
            user_id: userId,
            feature,
            step: step || ''
          }
        },
        update: {
          is_allowed: true,
          revoked_at: null,
          granted_at: new Date(),
          granted_by: grantedBy,
          reason
        },
        create: {
          user_id: userId,
          feature,
          step,
          is_allowed: true,
          granted_by: grantedBy,
          reason
        }
      });

      return {
        feature: access.feature,
        step: access.step || undefined,
        isAllowed: access.is_allowed,
        reason: access.reason || undefined
      };
    } catch (error) {
      console.error('Error granting access:', error);
      throw error;
    }
  }

  /**
   * Revoke access from a user for a feature/step
   */
  async revokeAccess(
    userId: number,
    feature: string,
    step: string | null,
    reason?: string
  ): Promise<FeatureAccess> {
    try {
      const access = await (prisma as any).user_feature_access.upsert({
        where: {
          user_feature_access_user_id_feature_step_key: {
            user_id: userId,
            feature,
            step: step || ''
          }
        },
        update: {
          is_allowed: false,
          revoked_at: new Date(),
          reason
        },
        create: {
          user_id: userId,
          feature,
          step,
          is_allowed: false,
          reason
        }
      });

      return {
        feature: access.feature,
        step: access.step || undefined,
        isAllowed: access.is_allowed,
        reason: access.reason || undefined
      };
    } catch (error) {
      console.error('Error revoking access:', error);
      throw error;
    }
  }

  /**
   * Update role permissions
   */
  async updateRolePermission(
    role: string,
    feature: string,
    permissions: Partial<PermissionCheck>,
    updatedBy: number
  ): Promise<PermissionCheck> {
    try {
      const rolePermission = await (prisma as any).role_permissions.upsert({
        where: {
          role_permissions_role_feature_key: {
            role,
            feature
          }
        },
        update: {
          can_view: permissions.canView ?? undefined,
          can_create: permissions.canCreate ?? undefined,
          can_edit: permissions.canEdit ?? undefined,
          can_delete: permissions.canDelete ?? undefined,
          can_approve: permissions.canApprove ?? undefined,
          updated_at: new Date(),
          updated_by: updatedBy
        },
        create: {
          role,
          feature,
          can_view: permissions.canView ?? false,
          can_create: permissions.canCreate ?? false,
          can_edit: permissions.canEdit ?? false,
          can_delete: permissions.canDelete ?? false,
          can_approve: permissions.canApprove ?? false,
          updated_by: updatedBy
        }
      });

      return {
        canView: rolePermission.can_view,
        canCreate: rolePermission.can_create,
        canEdit: rolePermission.can_edit,
        canDelete: rolePermission.can_delete,
        canApprove: rolePermission.can_approve
      };
    } catch (error) {
      console.error('Error updating role permission:', error);
      throw error;
    }
  }

  /**
   * Get all features for a module
   */
  async getModuleFeatures(module: string): Promise<any[]> {
    try {
      return await (prisma as any).feature_definitions.findMany({
        where: {
          module,
          is_active: true
        }
      });
    } catch (error) {
      console.error('Error getting module features:', error);
      return [];
    }
  }

  /**
   * Get all user accesses
   */
  async getUserAccesses(userId: number): Promise<FeatureAccess[]> {
    try {
      const accesses = await (prisma as any).user_feature_access.findMany({
        where: { user_id: userId }
      });

      return accesses.map((access: any) => ({
        feature: access.feature,
        step: access.step || undefined,
        isAllowed: access.is_allowed,
        reason: access.reason || undefined
      }));
    } catch (error) {
      console.error('Error getting user accesses:', error);
      return [];
    }
  }

  /**
   * Get all role permissions
   */
  async getRolePermissions(role: string): Promise<any[]> {
    try {
      return await (prisma as any).role_permissions.findMany({
        where: { role }
      });
    } catch (error) {
      console.error('Error getting role permissions:', error);
      return [];
    }
  }

  /**
   * Get users with specific access
   */
  async getUsersWithAccess(feature: string, step?: string): Promise<any[]> {
    try {
      return await (prisma as any).user_feature_access.findMany({
        where: {
          feature,
          step: step || null,
          is_allowed: true
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              role: true
            }
          }
        }
      });
    } catch (error) {
      console.error('Error getting users with access:', error);
      return [];
    }
  }
}

export default new RBACService();
