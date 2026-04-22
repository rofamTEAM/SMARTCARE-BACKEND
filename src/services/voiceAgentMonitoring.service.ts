import { PrismaClient } from '@prisma/client';
import { VoiceAgentLogger } from './voiceAgentLogger.service';

const prisma = new PrismaClient();

export interface DashboardMetrics {
  timestamp: Date;
  totalCalls: number;
  activeCalls: number;
  completedCalls: number;
  escalatedCalls: number;
  failedCalls: number;
  averageCallDuration: number;
  escalationRate: number;
  toolSuccessRate: number;
  departmentMetrics: DepartmentMetric[];
  alerts: Alert[];
}

export interface DepartmentMetric {
  department: string;
  callCount: number;
  escalationRate: number;
  averageDuration: number;
  successRate: number;
}

export interface Alert {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: Date;
  resolved: boolean;
}

export class VoiceAgentMonitoring {
  /**
   * Get comprehensive dashboard metrics
   */
  static async getDashboardMetrics(): Promise<DashboardMetrics> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    try {
      // Get call logs from last 24 hours
      const calls = await (prisma as any).voice_call_log.findMany({
        where: {
          start_time: { gte: oneDayAgo }
        }
      }).catch(() => []);

      // Get tool invocations
      const toolLogs = await (prisma as any).tool_invocation_log.findMany({
        where: {
          timestamp: { gte: oneDayAgo }
        }
      }).catch(() => []);

      // Calculate metrics
      const totalCalls = calls.length;
      const activeCalls = calls.filter((c: any) => c.status === 'in_progress').length;
      const completedCalls = calls.filter((c: any) => c.status === 'completed').length;
      const escalatedCalls = calls.filter((c: any) => c.status === 'escalated').length;
      const failedCalls = calls.filter((c: any) => c.status === 'failed').length;

      // Calculate average duration
      const durations = calls
        .filter((c: any) => c.start_time && c.end_time)
        .map((c: any) => (c.end_time!.getTime() - c.start_time.getTime()) / 1000);
      const avgDuration = durations.length > 0
        ? Math.round(durations.reduce((a: any, b: any) => a + b, 0) / durations.length)
        : 0;

      // Calculate escalation rate
      const escalationRate = totalCalls > 0
        ? Math.round((escalatedCalls / totalCalls) * 100)
        : 0;

      // Calculate tool success rate
      const toolSuccessRate = toolLogs.length > 0
        ? Math.round((toolLogs.filter((t: any) => t.success).length / toolLogs.length) * 100)
        : 0;

      // Get department metrics
      const departmentMetrics = await this.getDepartmentMetrics(oneDayAgo);

      // Get active alerts
      const alerts = await this.getActiveAlerts();

      return {
        timestamp: now,
        totalCalls,
        activeCalls,
        completedCalls,
        escalatedCalls,
        failedCalls,
        averageCallDuration: avgDuration,
        escalationRate,
        toolSuccessRate,
        departmentMetrics,
        alerts
      };
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error getting dashboard metrics', { error });
      return {
        timestamp: now,
        totalCalls: 0,
        activeCalls: 0,
        completedCalls: 0,
        escalatedCalls: 0,
        failedCalls: 0,
        averageCallDuration: 0,
        escalationRate: 0,
        toolSuccessRate: 0,
        departmentMetrics: [],
        alerts: []
      };
    }
  }

  /**
   * Get metrics by department
   */
  private static async getDepartmentMetrics(since: Date): Promise<DepartmentMetric[]> {
    try {
      const calls = await (prisma as any).voice_call_log.findMany({
        where: {
          start_time: { gte: since }
        }
      }).catch(() => []);

      const departments = [...new Set(calls.map((c: any) => c.department))];

      return departments.map((dept: any) => {
        const deptCalls = calls.filter((c: any) => c.department === dept);
        const escalated = deptCalls.filter((c: any) => c.status === 'escalated').length;
        const completed = deptCalls.filter((c: any) => c.status === 'completed').length;

        const durations = deptCalls
          .filter((c: any) => c.start_time && c.end_time)
          .map((c: any) => (c.end_time!.getTime() - c.start_time.getTime()) / 1000);
        const avgDuration = durations.length > 0
          ? Math.round(durations.reduce((a: any, b: any) => a + b, 0) / durations.length)
          : 0;

        return {
          department: dept as string,
          callCount: deptCalls.length,
          escalationRate: deptCalls.length > 0
            ? Math.round((escalated / deptCalls.length) * 100)
            : 0,
          averageDuration: avgDuration,
          successRate: deptCalls.length > 0
            ? Math.round((completed / deptCalls.length) * 100)
            : 0
        };
      });
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error getting department metrics', { error });
      return [];
    }
  }

  /**
   * Get active alerts
   */
  private static async getActiveAlerts(): Promise<Alert[]> {
    try {
      const alerts = await (prisma as any).monitoring_alert.findMany({
        where: {
          resolved: false
        },
        orderBy: { timestamp: 'desc' },
        take: 10
      }).catch(() => []);

      return alerts.map((a: any) => ({
        id: a.id,
        severity: a.severity as 'info' | 'warning' | 'critical',
        message: a.message,
        timestamp: a.timestamp,
        resolved: a.resolved
      }));
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error getting alerts', { error });
      return [];
    }
  }

  /**
   * Check for anomalies and create alerts
   */
  static async checkForAnomalies(): Promise<void> {
    try {
      const metrics = await this.getDashboardMetrics();

      // Alert if escalation rate > 30%
      if (metrics.escalationRate > 30) {
        await this.createAlert(
          'warning',
          `High escalation rate: ${metrics.escalationRate}% (threshold: 30%)`
        );
      }

      // Alert if tool success rate < 80%
      if (metrics.toolSuccessRate < 80) {
        await this.createAlert(
          'warning',
          `Low tool success rate: ${metrics.toolSuccessRate}% (threshold: 80%)`
        );
      }

      // Alert if failed calls > 10%
      const failureRate = metrics.totalCalls > 0
        ? Math.round((metrics.failedCalls / metrics.totalCalls) * 100)
        : 0;
      if (failureRate > 10) {
        await this.createAlert(
          'critical',
          `High failure rate: ${failureRate}% (threshold: 10%)`
        );
      }

      // Alert if average call duration > 10 minutes
      if (metrics.averageCallDuration > 600) {
        await this.createAlert(
          'info',
          `High average call duration: ${Math.round(metrics.averageCallDuration / 60)} minutes`
        );
      }

      // Check department-specific anomalies
      for (const dept of metrics.departmentMetrics) {
        if (dept.escalationRate > 40) {
          await this.createAlert(
            'warning',
            `High escalation rate in ${dept.department}: ${dept.escalationRate}%`
          );
        }

        if (dept.successRate < 70) {
          await this.createAlert(
            'warning',
            `Low success rate in ${dept.department}: ${dept.successRate}%`
          );
        }
      }
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error checking for anomalies', { error });
    }
  }

  /**
   * Create monitoring alert
   */
  private static async createAlert(
    severity: 'info' | 'warning' | 'critical',
    message: string
  ): Promise<void> {
    try {
      // Check if similar alert already exists
      const existingAlert = await (prisma as any).monitoring_alert.findFirst({
        where: {
          message,
          resolved: false,
          timestamp: {
            gte: new Date(Date.now() - 60 * 60 * 1000) // Last hour
          }
        }
      }).catch(() => null);

      if (existingAlert) {
        return; // Don't create duplicate alerts
      }

      await (prisma as any).monitoring_alert.create({
        data: {
          severity,
          message,
          timestamp: new Date(),
          resolved: false
        }
      }).catch(() => {
        // If table doesn't exist, just log
        VoiceAgentLogger.getLogger().warn('Could not create alert in database', { message });
      });

      VoiceAgentLogger.getLogger().warn('Monitoring Alert', { severity, message });
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error creating alert', { error });
    }
  }

  /**
   * Get tool performance metrics
   */
  static async getToolMetrics(): Promise<{
    toolName: string;
    callCount: number;
    successRate: number;
    averageDuration: number;
    errorRate: number;
  }[]> {
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      const toolLogs = await (prisma as any).tool_invocation_log.findMany({
        where: {
          timestamp: { gte: oneDayAgo }
        }
      }).catch(() => []);

      const tools = [...new Set(toolLogs.map((t: any) => t.tool_name))];

      return tools.map((toolName: any) => {
        const logs = toolLogs.filter((t: any) => t.tool_name === toolName);
        const successful = logs.filter((t: any) => t.success).length;
        const failed = logs.filter((t: any) => !t.success).length;

        const avgDuration = logs.length > 0
          ? Math.round(logs.reduce((sum: any, t: any) => sum + t.duration, 0) / logs.length)
          : 0;

        return {
          toolName,
          callCount: logs.length,
          successRate: logs.length > 0
            ? Math.round((successful / logs.length) * 100)
            : 0,
          averageDuration: avgDuration,
          errorRate: logs.length > 0
            ? Math.round((failed / logs.length) * 100)
            : 0
        };
      });
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error getting tool metrics', { error });
      return [];
    }
  }

  /**
   * Get user activity metrics
   */
  static async getUserMetrics(): Promise<{
    userId: string;
    callCount: number;
    averageCallDuration: number;
    escalationRate: number;
  }[]> {
    try {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      const calls = await (prisma as any).voice_call_log.findMany({
        where: {
          start_time: { gte: oneDayAgo }
        }
      }).catch(() => []);

      const users = [...new Set(calls.map((c: any) => c.user_id))];

      return users.map((userId: any) => {
        const userCalls = calls.filter((c: any) => c.user_id === userId);
        const escalated = userCalls.filter((c: any) => c.status === 'escalated').length;

        const durations = userCalls
          .filter((c: any) => c.start_time && c.end_time)
          .map((c: any) => (c.end_time!.getTime() - c.start_time.getTime()) / 1000);
        const avgDuration = durations.length > 0
          ? Math.round(durations.reduce((a: any, b: any) => a + b, 0) / durations.length)
          : 0;

        return {
          userId: userId as string,
          callCount: userCalls.length,
          averageCallDuration: avgDuration,
          escalationRate: userCalls.length > 0
            ? Math.round((escalated / userCalls.length) * 100)
            : 0
        };
      });
    } catch (error) {
      VoiceAgentLogger.getLogger().error('Error getting user metrics', { error });
      return [];
    }
  }
}

// Run anomaly checks every 5 minutes
setInterval(() => {
  VoiceAgentMonitoring.checkForAnomalies();
}, 5 * 60 * 1000);
