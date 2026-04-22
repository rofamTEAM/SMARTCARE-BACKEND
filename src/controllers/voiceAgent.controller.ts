import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { VoiceAgentLogger } from '../services/voiceAgentLogger.service';

const prisma = new PrismaClient();

export class VoiceAgentController {
  /**
   * Lookup patient by name or ID
   */
  static async lookupPatient(req: Request, res: Response): Promise<void> {
    try {
      const { query } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!query) {
        res.status(400).json({
          success: false,
          message: 'Query parameter required'
        });
        return;
      }

      const startTime = Date.now();

      // Search by ID or name
      const patient = await prisma.patients.findFirst({
        where: {
          OR: [
            { id: query },
            { patient_name: { contains: query, mode: 'insensitive' } },
            { patient_unique_id: query }
          ]
        },
        select: {
          id: true,
          patient_unique_id: true,
          patient_name: true,
          dob: true,
          gender: true,
          mobileno: true,
          email: true
        }
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'lookup_patient',
          { query },
          patient ? { found: true, patientId: patient.id } : { found: false },
          duration,
          !!patient
        );
      }

      if (!patient) {
        res.status(404).json({
          success: false,
          message: 'Patient not found'
        });
        return;
      }

      res.json({
        success: true,
        data: patient
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'lookup_patient',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error looking up patient',
        error: errorMsg
      });
    }
  }

  /**
   * Check patient appointments
   */
  static async checkAppointment(req: Request, res: Response): Promise<void> {
    try {
      const { patient_id, date } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!patient_id) {
        res.status(400).json({
          success: false,
          message: 'Patient ID required'
        });
        return;
      }

      const startTime = Date.now();

      const where: any = { patient_id: patient_id };
      if (date) {
        const appointmentDate = new Date(date);
        where.date = {
          gte: new Date(appointmentDate.setHours(0, 0, 0, 0)),
          lt: new Date(appointmentDate.setHours(23, 59, 59, 999))
        };
      }

      const appointments = await prisma.appointment.findMany({
        where,
        select: {
          id: true,
          date: true,
          doctor: true,
          appointment_status: true,
          message: true
        },
        orderBy: { date: 'asc' },
        take: 5
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_appointment',
          { patient_id, date },
          { count: appointments.length },
          duration,
          true
        );
      }

      res.json({
        success: true,
        data: appointments
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_appointment',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error checking appointments',
        error: errorMsg
      });
    }
  }

  /**
   * Check bed availability
   */
  static async checkBedAvailability(req: Request, res: Response): Promise<void> {
    try {
      const { ward } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!ward) {
        res.status(400).json({
          success: false,
          message: 'Ward parameter required'
        });
        return;
      }

      const startTime = Date.now();

      const beds = await prisma.bed.findMany({
        where: {
          bed_group_id: (await (prisma as any).bed_group.findFirst({ where: { name: ward } }))?.id,
          is_active: 'yes'
        },
        select: {
          id: true,
          name: true,
          bed_group_id: true,
          is_active: true
        }
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_bed_availability',
          { ward },
          { availableBeds: beds.length },
          duration,
          true
        );
      }

      res.json({
        success: true,
        data: {
          ward,
          availableBeds: beds.length,
          beds
        }
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_bed_availability',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error checking bed availability',
        error: errorMsg
      });
    }
  }

  /**
   * Check medicine stock
   */
  static async checkMedicineStock(req: Request, res: Response): Promise<void> {
    try {
      const { medicine_name } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!medicine_name) {
        res.status(400).json({
          success: false,
          message: 'Medicine name required'
        });
        return;
      }

      const startTime = Date.now();

      const medicine = await prisma.medicine_dosage.findFirst({
        where: {
          dosage: { contains: medicine_name, mode: 'insensitive' }
        },
        select: {
          id: true,
          dosage: true,
          dosage_form: true
        }
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_medicine_stock',
          { medicine_name },
          medicine ? { found: true } : { found: false },
          duration,
          !!medicine
        );
      }

      if (!medicine) {
        res.status(404).json({
          success: false,
          message: 'Medicine not found'
        });
        return;
      }

      res.json({
        success: true,
        data: medicine
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_medicine_stock',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error checking medicine stock',
        error: errorMsg
      });
    }
  }

  /**
   * Check lab results
   */
  static async checkLabResult(req: Request, res: Response): Promise<void> {
    try {
      const { patient_id, test_type } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!patient_id) {
        res.status(400).json({
          success: false,
          message: 'Patient ID required'
        });
        return;
      }

      const startTime = Date.now();

      const where: any = { patient_id: patient_id };
      if (test_type) {
        where.test_type = { contains: test_type, mode: 'insensitive' };
      }

      const results = await (prisma as any).pathology_test_result.findMany({
        where,
        select: {
          id: true,
          test_type: true,
          status: true,
          result_date: true,
          normal_range: true,
          value: true
        },
        orderBy: { result_date: 'desc' },
        take: 5
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_lab_result',
          { patient_id, test_type },
          { count: results.length },
          duration,
          true
        );
      }

      res.json({
        success: true,
        data: results
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_lab_result',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error checking lab results',
        error: errorMsg
      });
    }
  }

  /**
   * Check blood inventory
   */
  static async checkBloodInventory(req: Request, res: Response): Promise<void> {
    try {
      const { blood_group } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!blood_group) {
        res.status(400).json({
          success: false,
          message: 'Blood group required'
        });
        return;
      }

      const startTime = Date.now();

      const inventory = await prisma.blood_issue.findMany({
        where: {
          blood_group: blood_group
        },
        select: {
          id: true,
          blood_group: true,
          donor_name: true
        }
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_blood_inventory',
          { blood_group },
          { availableUnits: inventory.length },
          duration,
          true
        );
      }

      res.json({
        success: true,
        data: {
          bloodGroup: blood_group,
          availableUnits: inventory.length,
          units: inventory
        }
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'check_blood_inventory',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error checking blood inventory',
        error: errorMsg
      });
    }
  }

  /**
   * Get billing information
   */
  static async getBillingInfo(req: Request, res: Response): Promise<void> {
    try {
      const { patient_id } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!patient_id) {
        res.status(400).json({
          success: false,
          message: 'Patient ID required'
        });
        return;
      }

      const startTime = Date.now();

      const billing = await (prisma as any).billing.findMany({
        where: { patient_id: patient_id },
        select: {
          id: true,
          bill_no: true,
          total_amount: true,
          paid_amount: true,
          balance_amount: true,
          status: true,
          bill_date: true,
          due_date: true
        },
        orderBy: { bill_date: 'desc' },
        take: 5
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'get_billing_info',
          { patient_id },
          { count: billing.length },
          duration,
          true
        );
      }

      res.json({
        success: true,
        data: billing
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'get_billing_info',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error getting billing information',
        error: errorMsg
      });
    }
  }

  /**
   * Record triage assessment
   */
  static async triageAssessment(req: Request, res: Response): Promise<void> {
    try {
      const { patient_name, chief_complaint, triage_level } = req.body;
      const callId = req.headers['x-call-id'] as string;

      if (!patient_name || !chief_complaint || !triage_level) {
        res.status(400).json({
          success: false,
          message: 'Patient name, chief complaint, and triage level required'
        });
        return;
      }

      const startTime = Date.now();

      const triage = await (prisma as any).opd_triage.create({
        data: {
          patient_name: patient_name,
          chief_complaint: chief_complaint,
          triage_level: triage_level,
          assessment_time: new Date(),
          source: 'voice_agent'
        }
      });

      const duration = Date.now() - startTime;

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'triage_assessment',
          { patient_name, chief_complaint, triage_level },
          { triageId: triage.id },
          duration,
          true
        );
      }

      res.status(201).json({
        success: true,
        data: triage
      });
    } catch (error) {
      const callId = req.headers['x-call-id'] as string;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      if (callId) {
        await VoiceAgentLogger.logToolInvocation(
          callId,
          'triage_assessment',
          req.body,
          {},
          0,
          false,
          errorMsg
        );
      }

      res.status(500).json({
        success: false,
        message: 'Error recording triage assessment',
        error: errorMsg
      });
    }
  }

  /**
   * Escalate call
   */
  static async escalateCall(req: Request, res: Response): Promise<void> {
    try {
      const { reason, priority } = req.body;
      const callId = req.headers['x-call-id'] as string;
      const userId = req.user?.id;

      if (!reason || !priority) {
        res.status(400).json({
          success: false,
          message: 'Reason and priority required'
        });
        return;
      }

      if (!['routine', 'urgent', 'emergency'].includes(priority)) {
        res.status(400).json({
          success: false,
          message: 'Invalid priority level'
        });
        return;
      }

      // Log escalation
      if (callId) {
        await VoiceAgentLogger.logEscalation(callId, reason, priority);
      }

      // Create escalation ticket
      const escalation = await (prisma as any).escalation_ticket.create({
        data: {
          call_id: callId || 'unknown',
          reason,
          priority,
          status: 'pending',
          created_by: userId || 'voice_agent',
          created_at: new Date()
        }
      });

      res.status(201).json({
        success: true,
        message: 'Call escalated successfully',
        data: {
          ticketId: escalation.id,
          priority,
          estimatedWaitTime: priority === 'emergency' ? '< 1 minute' : '5-10 minutes'
        }
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      res.status(500).json({
        success: false,
        message: 'Error escalating call',
        error: errorMsg
      });
    }
  }

  /**
   * Get voice agent metrics
   */
  static async getMetrics(req: Request, res: Response): Promise<void> {
    try {
      const { department } = req.query;

      const metrics = await VoiceAgentLogger.getCallMetrics(department as string);

      res.json({
        success: true,
        data: metrics
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';

      res.status(500).json({
        success: false,
        message: 'Error getting metrics',
        error: errorMsg
      });
    }
  }

  /**
   * Generate Deepgram token for voice agent
   * Returns a short-lived token that never exposes the API key to the client
   */
  static async generateDeepgramToken(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
        return;
      }

      const apiKey = process.env.DEEPGRAM_API_KEY;
      if (!apiKey) {
        console.error('Deepgram API key not configured');
        res.status(500).json({
          success: false,
          message: 'Deepgram not configured'
        });
        return;
      }

      // Mint a short-lived (60s) temporary key — real key never reaches the client
      const response = await fetch('https://api.deepgram.com/v1/auth/grant', {
        method: 'POST',
        headers: {
          Authorization: `Token ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ time_to_live_in_seconds: 60 }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error('Deepgram token error:', text);
        res.status(response.status).json({
          success: false,
          message: 'Failed to generate token'
        });
        return;
      }

      const { key } = await response.json() as { key: string };

      // Log token generation for audit
      VoiceAgentLogger.getLogger().info('Deepgram token generated', {
        callId: req.headers['x-call-id'] as string,
        userId,
        action: 'TOKEN_GENERATED',
        details: 'Deepgram token generated successfully'
      });

      res.json({
        success: true,
        data: { token: key }
      });
    } catch (error) {
      console.error('Token generation error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

}
