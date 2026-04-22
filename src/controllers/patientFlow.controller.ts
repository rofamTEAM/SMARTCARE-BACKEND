import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';

// Initialize patient flow on reception
export const initializePatientFlow = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      patientId,
      visitType,
      triageLevel,
      insuranceProvider,
      insurancePolicyNo,
      preAuthorizationNo,
      chiefComplaint,
      temperature,
      bloodPressure,
      pulse,
      weight,
      height
    } = req.body;

    // Create patient flow record
    const patientFlow = await prisma.patientFlow.create({
      data: {
        patientId,
        visitType,
        triageLevel,
        currentDepartment: 'Reception',
        currentStatus: 'Waiting',
        checkInTime: new Date(),
        insuranceProvider,
        insurancePolicyNo,
        preAuthorizationNo
      }
    });

    // Record initial vitals
    if (temperature || bloodPressure || pulse || weight || height) {
      await prisma.patientVitals.create({
        data: {
          patientFlowId: patientFlow.id,
          temperature: temperature ? parseFloat(temperature) : null,
          bloodPressure,
          pulse: pulse ? parseInt(pulse) : null,
          weight: weight ? parseFloat(weight) : null,
          height: height ? parseFloat(height) : null,
          recordedBy: req.user?.id
        }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Patient flow initialized',
      data: { patientFlow }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error initializing patient flow',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Get patient flow by ID
export const getPatientFlow = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const patientFlow = await prisma.patientFlow.findUnique({
      where: { id: parseInt(id) },
      include: {
        flowTransitions: { orderBy: { transitionTime: 'desc' } }
      }
    });

    if (!patientFlow) {
      res.status(404).json({
        success: false,
        message: 'Patient flow not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: { patientFlow }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching patient flow',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Get patient flow by patient ID
export const getPatientFlowByPatientId = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId } = req.params;

    const patientFlow = await prisma.patientFlow.findFirst({
      where: { patientId: parseInt(patientId), discharged: false },
      include: {
        flowTransitions: { orderBy: { transitionTime: 'desc' } }
      }
    });

    if (!patientFlow) {
      res.status(404).json({
        success: false,
        message: 'Active patient flow not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: { patientFlow }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching patient flow',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Transition patient to next department
export const transitionPatient = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientFlowId, toDepartment, transitionReason, handoffNotes } = req.body;

    const patientFlow = await prisma.patientFlow.findUnique({
      where: { id: patientFlowId }
    });

    if (!patientFlow) {
      res.status(404).json({
        success: false,
        message: 'Patient flow not found'
      } as ApiResponse);
      return;
    }

    // Create transition record
    const transition = await prisma.patientFlowTransition.create({
      data: {
        patientFlowId,
        fromDepartment: patientFlow.currentDepartment,
        toDepartment,
        fromStatus: patientFlow.currentStatus,
        toStatus: 'Waiting',
        transitionReason,
        handoffNotes,
        acknowledgedBy: req.user?.id
      }
    });

    // Update patient flow
    const updatedFlow = await prisma.patientFlow.update({
      where: { id: patientFlowId },
      data: {
        currentDepartment: toDepartment,
        currentStatus: 'Waiting',
        nextDepartment: null
      }
    });

    // Add to department queue
    const queuePosition = await prisma.departmentQueue.count({
      where: { department: toDepartment, leftQueueAt: null }
    });

    await prisma.departmentQueue.create({
      data: {
        patientFlowId,
        department: toDepartment,
        queuePosition: queuePosition + 1
      }
    });

    res.json({
      success: true,
      message: 'Patient transitioned successfully',
      data: { transition, updatedFlow }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error transitioning patient',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Update patient status
export const updatePatientStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientFlowId, status } = req.body;

    const updatedFlow = await prisma.patientFlow.update({
      where: { id: patientFlowId },
      data: { currentStatus: status }
    });

    res.json({
      success: true,
      message: 'Patient status updated',
      data: { patientFlow: updatedFlow }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating patient status',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Record patient vitals
export const recordVitals = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientFlowId, temperature, bloodPressure, pulse, respiratoryRate, weight, height } = req.body;

    const vitals = await prisma.patientVitals.create({
      data: {
        patientFlowId,
        temperature: temperature ? parseFloat(temperature) : null,
        bloodPressure,
        pulse: pulse ? parseInt(pulse) : null,
        respiratoryRate: respiratoryRate ? parseInt(respiratoryRate) : null,
        weight: weight ? parseFloat(weight) : null,
        height: height ? parseFloat(height) : null,
        recordedBy: req.user?.id
      }
    });

    res.status(201).json({
      success: true,
      message: 'Vitals recorded',
      data: { vitals }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error recording vitals',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Issue orders (Lab, Imaging, Medication, Procedure)
export const issueOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientFlowId, orderType, orderDescription, expectedResultDate } = req.body;

    const order = await prisma.patientOrders.create({
      data: {
        patientFlowId,
        orderType,
        orderDescription,
        issuedBy: req.user?.id,
        expectedResultDate: expectedResultDate ? new Date(expectedResultDate) : null
      }
    });

    res.status(201).json({
      success: true,
      message: 'Order issued',
      data: { order }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error issuing order',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Get patient orders
export const getPatientOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientFlowId } = req.params;

    const orders = await prisma.patientOrders.findMany({
      where: { patientFlowId: parseInt(patientFlowId) },
      orderBy: { issuedAt: 'desc' }
    });

    res.json({
      success: true,
      data: { orders }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Update order result
export const updateOrderResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId, resultStatus, resultNotes } = req.body;

    const order = await prisma.patientOrders.update({
      where: { id: orderId },
      data: {
        resultStatus,
        resultNotes,
        resultReceivedAt: new Date()
      }
    });

    res.json({
      success: true,
      message: 'Order result updated',
      data: { order }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating order result',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Get department queue
export const getDepartmentQueue = async (req: Request, res: Response): Promise<void> => {
  try {
    const { department } = req.params;

    const queue = await prisma.departmentQueue.findMany({
      where: { department, leftQueueAt: null },
      orderBy: { queuePosition: 'asc' }
    });

    res.json({
      success: true,
      data: { queue }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching queue',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Create discharge summary
export const createDischargeSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      patientFlowId,
      finalDiagnosis,
      treatmentProvided,
      medications,
      followUpInstructions,
      warningSignsEducation,
      nextAppointmentDate,
      nextAppointmentDept,
      billStatus,
      outstandingBalance
    } = req.body;

    const summary = await prisma.dischargeSummary.create({
      data: {
        patientFlowId,
        finalDiagnosis,
        treatmentProvided,
        medications,
        followUpInstructions,
        warningSignsEducation,
        nextAppointmentDate: nextAppointmentDate ? new Date(nextAppointmentDate) : null,
        nextAppointmentDept,
        billStatus,
        outstandingBalance: outstandingBalance ? parseFloat(outstandingBalance) : null,
        dischargedBy: req.user?.id
      }
    });

    // Mark patient as discharged
    await prisma.patientFlow.update({
      where: { id: patientFlowId },
      data: {
        discharged: true,
        dischargeDate: new Date(),
        checkOutTime: new Date()
      }
    });

    res.status(201).json({
      success: true,
      message: 'Discharge summary created',
      data: { summary }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating discharge summary',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Get discharge summary
export const getDischargeSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientFlowId } = req.params;

    const summary = await prisma.dischargeSummary.findFirst({
      where: { patientFlowId: parseInt(patientFlowId) }
    });

    if (!summary) {
      res.status(404).json({
        success: false,
        message: 'Discharge summary not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      data: { summary }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching discharge summary',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

// Get patient flow history
export const getPatientFlowHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId } = req.params;

    const flows = await prisma.patientFlow.findMany({
      where: { patientId: parseInt(patientId) },
      include: {
        flowTransitions: { orderBy: { transitionTime: 'desc' } }
      },
      orderBy: { checkInTime: 'desc' }
    });

    res.json({
      success: true,
      data: { flows }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching patient flow history',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};
