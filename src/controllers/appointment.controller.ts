import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';
import { sendEmail } from '../utils/email.utils';

export const createAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      patientId,
      appointmentNo,
      date,
      patientName,
      gender,
      email,
      mobileno,
      doctor,
      amount,
      message,
      source,
      age,
      address
    } = req.body;

    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        appointmentNo: appointmentNo || `APT${Date.now()}`,
        date: date ? new Date(date) : new Date(),
        patientName,
        gender,
        email,
        mobileno,
        doctor,
        amount: amount || '0',
        message: message || '',
        appointmentStatus: 'Scheduled',
        source: source || 'Online',
        isOpd: 'Yes',
        isIpd: 'No',
        age: age || null,
        address: address || ''
      }
    });

    // Send confirmation email
    if (email) {
      try {
        await sendEmail({
          to: email,
          subject: 'Appointment Confirmation',
          html: `
            <h2>Appointment Confirmed</h2>
            <p>Dear ${patientName},</p>
            <p>Your appointment has been scheduled successfully.</p>
            <p><strong>Appointment Details:</strong></p>
            <ul>
              <li>Appointment No: ${appointment.appointmentNo}</li>
              <li>Date: ${appointment.date}</li>
              <li>Doctor: ${doctor}</li>
              <li>Amount: $${amount}</li>
            </ul>
            <p>Please arrive 15 minutes before your scheduled time.</p>
            <p>Thank you!</p>
          `
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      data: { appointment }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getAllAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, status, doctor, date, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (status) {
      where.appointmentStatus = status;
    }

    if (doctor) {
      where.doctor = { contains: doctor as string, mode: 'insensitive' };
    }

    if (date) {
      const searchDate = new Date(date as string);
      where.date = {
        gte: new Date(searchDate.setHours(0, 0, 0, 0)),
        lte: new Date(searchDate.setHours(23, 59, 59, 999))
      };
    }

    if (search) {
      where.OR = [
        { patientName: { contains: search as string, mode: 'insensitive' } },
        { appointmentNo: { contains: search as string } },
        { email: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { date: 'desc' }
      }),
      prisma.appointment.count({ where })
    ]);

    res.json({
      success: true,
      message: 'Appointments retrieved successfully',
      data: {
        appointments,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getAppointmentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.findUnique({
      where: { id: parseInt(id) }
    });

    if (!appointment) {
      res.status(404).json({
        success: false,
        message: 'Appointment not found'
      } as ApiResponse);
      return;
    }

    res.json({
      success: true,
      message: 'Appointment retrieved successfully',
      data: { appointment }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const updateAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }

    const appointment = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    // Send update notification email
    if (appointment.email && updateData.appointmentStatus) {
      try {
        await sendEmail({
          to: appointment.email,
          subject: 'Appointment Status Update',
          html: `
            <h2>Appointment Status Updated</h2>
            <p>Dear ${appointment.patientName},</p>
            <p>Your appointment status has been updated to: <strong>${updateData.appointmentStatus}</strong></p>
            <p><strong>Appointment Details:</strong></p>
            <ul>
              <li>Appointment No: ${appointment.appointmentNo}</li>
              <li>Date: ${appointment.date}</li>
              <li>Doctor: ${appointment.doctor}</li>
            </ul>
            <p>Thank you!</p>
          `
        });
      } catch (emailError) {
        console.error('Failed to send update email:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      data: { appointment }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const cancelAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const appointment = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: { 
        appointmentStatus: 'Cancelled',
        message: reason || 'Cancelled by user'
      }
    });

    // Send cancellation email
    if (appointment.email) {
      try {
        await sendEmail({
          to: appointment.email,
          subject: 'Appointment Cancelled',
          html: `
            <h2>Appointment Cancelled</h2>
            <p>Dear ${appointment.patientName},</p>
            <p>Your appointment has been cancelled.</p>
            <p><strong>Appointment Details:</strong></p>
            <ul>
              <li>Appointment No: ${appointment.appointmentNo}</li>
              <li>Date: ${appointment.date}</li>
              <li>Doctor: ${appointment.doctor}</li>
              <li>Reason: ${reason || 'Not specified'}</li>
            </ul>
            <p>Please contact us to reschedule if needed.</p>
          `
        });
      } catch (emailError) {
        console.error('Failed to send cancellation email:', emailError);
      }
    }

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: { appointment }
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};