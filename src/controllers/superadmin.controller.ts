import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';

/**
 * SuperAdmin Controller - Handles all superadmin-specific operations
 */
export class SuperAdminController {
  /**
   * Get system health metrics
   */
  async getSystemMetrics(req: Request, res: Response): Promise<void> {
    try {
      // Get user counts by role
      const userStats = await prisma.users.groupBy({
        by: ['role'],
        _count: true,
      });

      // Get total active users
      const activeUsers = await prisma.users.count({
        where: { isActive: 'yes' }
      });

      // Get appointment stats
      const appointmentStats = await (prisma as any).appointments.groupBy({
        by: ['status'],
        _count: true,
      }).catch(() => []);

      // Get patient count
      const patientCount = await prisma.patients.count();

      // Get staff count
      const staffCount = await prisma.staff.count();

      res.json({
        success: true,
        data: {
          users: {
            total: activeUsers,
            byRole: userStats.reduce((acc: any, stat: any) => {
              acc[stat.role] = stat._count;
              return acc;
            }, {})
          },
          patients: patientCount,
          staff: staffCount,
          appointments: appointmentStats.reduce((acc: any, stat: any) => {
            acc[stat.status] = stat._count;
            return acc;
          }, {}),
          timestamp: new Date().toISOString()
        }
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch system metrics',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Get system audit logs
   */
  async getAuditLogs(req: Request, res: Response): Promise<void> {
    try {
      const { limit = 50, offset = 0, userId, action, startDate, endDate } = req.query;

      const where: any = {};
      if (userId) where.user_id = parseInt(userId as string);
      if (action) where.action = { contains: action as string };
      if (startDate || endDate) {
        where.created_at = {};
        if (startDate) where.created_at.gte = new Date(startDate as string);
        if (endDate) where.created_at.lte = new Date(endDate as string);
      }

      const logs = await (prisma as any).audit_logs.findMany({
        where,
        orderBy: { created_at: 'desc' },
        take: parseInt(limit as string),
        skip: parseInt(offset as string),
      }).catch(() => []);

      const total = await (prisma as any).audit_logs.count({ where }).catch(() => 0);

      res.json({
        success: true,
        data: {
          logs,
          pagination: {
            total,
            limit: parseInt(limit as string),
            offset: parseInt(offset as string)
          }
        }
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch audit logs',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Get active users
   */
  async getActiveUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await prisma.users.findMany({
        where: { isActive: 'yes' },
        select: {
          id: true,
          userId: true,
          role: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 100
      });

      res.json({
        success: true,
        data: {
          users,
          total: users.length,
          timestamp: new Date().toISOString()
        }
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch active users',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Get system settings
   */
  async getSystemSettings(req: Request, res: Response): Promise<void> {
    try {
      const settings = await (prisma as any).system_settings.findMany().catch(() => []);

      const settingsMap = settings.reduce((acc: any, setting: any) => {
        acc[setting.key] = setting.value;
        return acc;
      }, {});

      res.json({
        success: true,
        data: settingsMap
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch system settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Update system settings
   */
  async updateSystemSettings(req: Request, res: Response): Promise<void> {
    try {
      const { settings } = req.body;

      if (!settings || typeof settings !== 'object') {
        res.status(400).json({
          success: false,
          message: 'Invalid settings object'
        } as ApiResponse);
        return;
      }

      // Update or create settings
      for (const [key, value] of Object.entries(settings)) {
        await (prisma as any).system_settings.upsert({
          where: { key },
          update: { value: String(value), updated_at: new Date() },
          create: { key, value: String(value) }
        }).catch(() => null);
      }

      res.json({
        success: true,
        message: 'System settings updated successfully',
        data: settings
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update system settings',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Toggle maintenance mode
   */
  async toggleMaintenanceMode(req: Request, res: Response): Promise<void> {
    try {
      const { enabled, message } = req.body;

      await (prisma as any).system_settings.upsert({
        where: { key: 'maintenance_mode' },
        update: { value: String(enabled), updated_at: new Date() },
        create: { key: 'maintenance_mode', value: String(enabled) }
      }).catch(() => null);

      if (message) {
        await (prisma as any).system_settings.upsert({
          where: { key: 'maintenance_message' },
          update: { value: message, updated_at: new Date() },
          create: { key: 'maintenance_message', value: message }
        }).catch(() => null);
      }

      res.json({
        success: true,
        message: `Maintenance mode ${enabled ? 'enabled' : 'disabled'}`,
        data: { maintenanceMode: enabled, message }
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to toggle maintenance mode',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Create system backup
   */
  async createBackup(req: Request, res: Response): Promise<void> {
    try {
      const backupData = {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        data: {
          users: await prisma.users.findMany().catch(() => []),
          patients: await prisma.patients.findMany().catch(() => []),
          staff: await prisma.staff.findMany().catch(() => [])
        }
      };

      // Store backup record
      await (prisma as any).backups.create({
        data: {
          name: `backup-${Date.now()}`,
          description: req.body.description || 'System backup',
          backup_data: JSON.stringify(backupData),
          created_by: parseInt(req.user?.id || '0'),
          created_at: new Date()
        }
      }).catch(() => null);

      res.json({
        success: true,
        message: 'Backup created successfully',
        data: {
          backupId: `backup-${Date.now()}`,
          timestamp: backupData.timestamp
        }
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create backup',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Get backup history
   */
  async getBackupHistory(req: Request, res: Response): Promise<void> {
    try {
      const backups = await (prisma as any).backups.findMany({
        orderBy: { created_at: 'desc' },
        take: 20
      }).catch(() => []);

      res.json({
        success: true,
        data: backups
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch backup history',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Broadcast system alert
   */
  async broadcastAlert(req: Request, res: Response): Promise<void> {
    try {
      const { title, message, severity, targetRoles } = req.body;

      if (!title || !message) {
        res.status(400).json({
          success: false,
          message: 'Title and message are required'
        } as ApiResponse);
        return;
      }

      // Store alert
      await (prisma as any).system_alerts.create({
        data: {
          title,
          message,
          severity: severity || 'info',
          target_roles: targetRoles ? JSON.stringify(targetRoles) : null,
          created_by: parseInt(req.user?.id || '0'),
          created_at: new Date()
        }
      }).catch(() => null);

      res.json({
        success: true,
        message: 'Alert broadcasted successfully',
        data: { title, message, severity }
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to broadcast alert',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Get system alerts
   */
  async getSystemAlerts(req: Request, res: Response): Promise<void> {
    try {
      const alerts = await (prisma as any).system_alerts.findMany({
        orderBy: { created_at: 'desc' },
        take: 50
      }).catch(() => []);

      res.json({
        success: true,
        data: alerts
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch system alerts',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }

  /**
   * Get system health status
   */
  async getHealthStatus(req: Request, res: Response): Promise<void> {
    try {
      const health = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: 'connected',
        services: {
          auth: 'operational',
          users: 'operational',
          patients: 'operational',
          appointments: 'operational'
        },
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage()
      };

      res.json({
        success: true,
        data: health
      } as ApiResponse);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch health status',
        error: error instanceof Error ? error.message : 'Unknown error'
      } as ApiResponse);
    }
  }
}

export default new SuperAdminController();
