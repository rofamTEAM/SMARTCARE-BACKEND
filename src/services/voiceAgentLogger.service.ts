import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Simple console logger (replacing winston for now)
const logger = {
  info: (msg: string, meta?: any) => console.log(`[INFO] ${msg}`, meta || ''),
  warn: (msg: string, meta?: any) => console.warn(`[WARN] ${msg}`, meta || ''),
  error: (msg: string, meta?: any) => console.error(`[ERROR] ${msg}`, meta || ''),
};

export interface VoiceCallLog {
  callId: string;
  userId: string;
  department: string;
  startTime: Date;
  endTime?: Date;
  duration?: number; // in seconds
  status: 'initiated' | 'in_progress' | 'completed' | 'failed' | 'escalated';
  toolsUsed: string[];
  escalationReason?: string;
  escalationPriority?: 'routine' | 'urgent' | 'emergency';
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface ToolInvocationLog {
  callId: string;
  toolName: string;
  parameters: Record<string, any>;
  result: Record<string, any>;
  duration: number; // in milliseconds
  success: boolean;
  errorMessage?: string;
  timestamp: Date;
}

export class VoiceAgentLogger {
  /**
   * Log voice call initiation
   */
  static async logCallInitiated(callId: string, userId: string, department: string): Promise<void> {
    try {
      logger.info('Voice call initiated', {
        callId,
        userId,
        department,
        timestamp: new Date().toISOString()
      });

      // Store in database for audit trail
      await (prisma as any).voice_call_log.create({
        data: {
          call_id: callId,
          user_id: userId,
          department,
          status: 'initiated',
          start_time: new Date(),
          tools_used: []
        }
      }).catch((err: any) => {
        // If table doesn't exist, just log to file
        logger.warn('Could not store call log in database', { error: err.message });
      });
    } catch (error) {
      logger.error('Error logging call initiation', { error, callId });
    }
  }

  /**
   * Log tool invocation
   */
  static async logToolInvocation(
    callId: string,
    toolName: string,
    parameters: Record<string, any>,
    result: Record<string, any>,
    duration: number,
    success: boolean,
    errorMessage?: string
  ): Promise<void> {
    try {
      logger.info('Tool invoked', {
        callId,
        toolName,
        success,
        duration,
        timestamp: new Date().toISOString()
      });

      // Store in database
      await (prisma as any).tool_invocation_log.create({
        data: {
          call_id: callId,
          tool_name: toolName,
          parameters,
          result,
          duration,
          success,
          error_message: errorMessage,
          timestamp: new Date()
        }
      }).catch((err: any) => {
        logger.warn('Could not store tool log in database', { error: err.message });
      });
    } catch (error) {
      logger.error('Error logging tool invocation', { error, callId, toolName });
    }
  }

  /**
   * Log call escalation
   */
  static async logEscalation(
    callId: string,
    reason: string,
    priority: 'routine' | 'urgent' | 'emergency'
  ): Promise<void> {
    try {
      logger.warn('Call escalated', {
        callId,
        reason,
        priority,
        timestamp: new Date().toISOString()
      });

      // Update call log
      await (prisma as any).voice_call_log.update({
        where: { call_id: callId },
        data: {
          status: 'escalated',
          escalation_reason: reason,
          escalation_priority: priority
        }
      }).catch((err: any) => {
        logger.warn('Could not update call log in database', { error: err.message });
      });
    } catch (error) {
      logger.error('Error logging escalation', { error, callId });
    }
  }

  /**
   * Log call completion
   */
  static async logCallCompleted(
    callId: string,
    toolsUsed: string[],
    status: 'completed' | 'failed' = 'completed',
    errorMessage?: string
  ): Promise<void> {
    try {
      const endTime = new Date();
      
      logger.info('Voice call completed', {
        callId,
        status,
        toolsUsed,
        timestamp: endTime.toISOString()
      });

      // Update call log
      await (prisma as any).voice_call_log.update({
        where: { call_id: callId },
        data: {
          status,
          end_time: endTime,
          tools_used: toolsUsed,
          error_message: errorMessage
        }
      }).catch((err: any) => {
        logger.warn('Could not update call log in database', { error: err.message });
      });
    } catch (error) {
      logger.error('Error logging call completion', { error, callId });
    }
  }

  /**
   * Get call metrics for monitoring
   */
  static async getCallMetrics(departmentFilter?: string): Promise<{
    totalCalls: number;
    completedCalls: number;
    escalatedCalls: number;
    failedCalls: number;
    averageDuration: number;
    escalationRate: number;
  }> {
    try {
      const where = departmentFilter ? { department: departmentFilter } : {};
      
      const calls = await (prisma as any).voice_call_log.findMany({ where }).catch(() => []);
      
      if (calls.length === 0) {
        return {
          totalCalls: 0,
          completedCalls: 0,
          escalatedCalls: 0,
          failedCalls: 0,
          averageDuration: 0,
          escalationRate: 0
        };
      }

      const completed = calls.filter((c: any) => c.status === 'completed').length;
      const escalated = calls.filter((c: any) => c.status === 'escalated').length;
      const failed = calls.filter((c: any) => c.status === 'failed').length;

      const durations = calls
        .filter((c: any) => c.start_time && c.end_time)
        .map((c: any) => (c.end_time!.getTime() - c.start_time.getTime()) / 1000);

      const avgDuration = durations.length > 0
        ? durations.reduce((a: any, b: any) => a + b, 0) / durations.length
        : 0;

      return {
        totalCalls: calls.length,
        completedCalls: completed,
        escalatedCalls: escalated,
        failedCalls: failed,
        averageDuration: Math.round(avgDuration),
        escalationRate: Math.round((escalated / calls.length) * 100)
      };
    } catch (error) {
      logger.error('Error getting call metrics', { error });
      return {
        totalCalls: 0,
        completedCalls: 0,
        escalatedCalls: 0,
        failedCalls: 0,
        averageDuration: 0,
        escalationRate: 0
      };
    }
  }

  /**
   * Get logger instance for custom logging
   */
  static getLogger() {
    return logger;
  }
}
