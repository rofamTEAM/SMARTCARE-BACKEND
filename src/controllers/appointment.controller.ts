import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';
import { sendEmail } from '../utils/email.utils';
import websocketService from '../services/websocket.service';
import { mapCamelToSnakeKeys } from '../utils/fieldMapper';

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
      doctorId,
      amount,
      message,
      source,
      age,
      address
    } = req.body;

    const mappedData = mapCamelToSnakeKeys({
      patientId: patientId || 1,
      appointmentNo: appointmentNo || `APT${Date.now()}`,
      date: date ? new Date(date) : new Date(),
      patientName: patientName || '',
      gender: gender || '',
      email: email || '',
      mobileno: mobileno || '',
      doctor: doctor || '',
      doctorId: doctorId || null,
      amount: amount || '0',
      message: message || '',
      appointmentStatus: 'Scheduled',
      source: source || 'Online',
      isOpd: 'Yes',
      isIpd: 'No',
      age: age || null,
      address: address || ''
    });

    const appointment = await prisma.appointment.create({
      data: mappedData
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

    // Emit real-time notifications
    const appointmentWithDetails = {
      ...appointment,
      updatedAt: new Date(),
      updatedBy: req.body.updatedBy || 'system'
    };

    // Notify the assigned doctor
    if (appointment.doctor) {
      websocketService.notifyDoctorAppointmentUpdate(parseInt(appointment.doctor), appointmentWithDetails);
    }

    // Notify all receptionists
    websocketService.notifyReceptionistsAppointmentUpdate(appointmentWithDetails);

    // Notify admins
    websocketService.notifyAdminsAppointmentUpdate(appointmentWithDetails);

    // Notify all subscribers of this specific appointment
    websocketService.notifyAppointmentUpdate(appointment.id, appointmentWithDetails);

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

    // Emit real-time notifications
    const appointmentWithDetails = {
      ...appointment,
      updatedAt: new Date(),
      updatedBy: req.body.updatedBy || 'system'
    };

    // Notify the assigned doctor
    if (appointment.doctor) {
      websocketService.notifyDoctorAppointmentUpdate(parseInt(appointment.doctor), appointmentWithDetails);
    }

    // Notify all receptionists
    websocketService.notifyReceptionistsAppointmentUpdate(appointmentWithDetails);

    // Notify admins
    websocketService.notifyAdminsAppointmentUpdate(appointmentWithDetails);

    // Notify all subscribers of this specific appointment
    websocketService.notifyAppointmentUpdate(appointment.id, appointmentWithDetails);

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

export const approveAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: { appointmentStatus: 'Approved' }
    });

    // Emit real-time notifications
    const appointmentWithDetails = {
      ...appointment,
      updatedAt: new Date(),
      updatedBy: req.body.updatedBy || 'system'
    };

    if (appointment.doctor) {
      websocketService.notifyDoctorAppointmentUpdate(parseInt(appointment.doctor), appointmentWithDetails);
    }
    websocketService.notifyReceptionistsAppointmentUpdate(appointmentWithDetails);
    websocketService.notifyAdminsAppointmentUpdate(appointmentWithDetails);
    websocketService.notifyAppointmentUpdate(appointment.id, appointmentWithDetails);

    res.json({
      success: true,
      message: 'Appointment approved successfully',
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

export const disapproveAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: { appointmentStatus: 'Disapproved' }
    });

    // Emit real-time notifications
    const appointmentWithDetails = {
      ...appointment,
      updatedAt: new Date(),
      updatedBy: req.body.updatedBy || 'system'
    };

    if (appointment.doctor) {
      websocketService.notifyDoctorAppointmentUpdate(parseInt(appointment.doctor), appointmentWithDetails);
    }
    websocketService.notifyReceptionistsAppointmentUpdate(appointmentWithDetails);
    websocketService.notifyAdminsAppointmentUpdate(appointmentWithDetails);
    websocketService.notifyAppointmentUpdate(appointment.id, appointmentWithDetails);

    res.json({
      success: true,
      message: 'Appointment disapproved successfully',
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

export const moveToOpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: { isOpd: 'Yes', isIpd: 'No' }
    });

    res.json({
      success: true,
      message: 'Appointment moved to OPD successfully',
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

export const moveToIpd = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.update({
      where: { id: parseInt(id) },
      data: { isIpd: 'Yes', isOpd: 'No' }
    });

    res.json({
      success: true,
      message: 'Appointment moved to IPD successfully',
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

export const deleteAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.appointment.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Appointment deleted successfully'
    } as ApiResponse);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getDoctorAppointments = async (req: Request, res: Response): Promise<void> => {
  try {
    const { doctorId } = req.params;
    const { page = 1, limit = 10, status, date, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {
      doctorId: parseInt(doctorId)
    };

    if (status) {
      where.appointmentStatus = status;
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
      message: 'Doctor appointments retrieved successfully',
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

export const getAvailableSlots = async (req: Request, res: Response): Promise<void> => {
  try {
    const { doctorId, date } = req.query;

    if (!doctorId || !date) {
      res.status(400).json({
        success: false,
        message: 'doctorId and date are required'
      } as ApiResponse);
      return;
    }

    const selectedDate = new Date(date as string);
    const dayStart = new Date(selectedDate);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(selectedDate);
    dayEnd.setHours(23, 59, 59, 999);

    // Get all appointments for this doctor on this date
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: Number(doctorId),
        date: {
          gte: dayStart,
          lte: dayEnd
        },
        appointmentStatus: {
          not: 'Cancelled'
        }
      },
      select: {
        date: true
      }
    });

    // Define available time slots (9 AM to 5 PM, 30-minute intervals)
    const slots = [];
    const slotDuration = 30; // minutes
    const startHour = 9;
    const endHour = 17;

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const slotTime = new Date(selectedDate);
        slotTime.setHours(hour, minute, 0, 0);

        // Check if slot is already booked
        const isBooked = appointments.some(apt => {
          const aptTime = new Date(apt.date);
          return aptTime.getTime() === slotTime.getTime();
        });

        slots.push({
          time: slotTime.toISOString(),
          available: !isBooked
        });
      }
    }

    res.json({
      success: true,
      message: 'Available slots retrieved successfully',
      data: {
        doctorId: Number(doctorId),
        date: selectedDate.toISOString().split('T')[0],
        slots: slots.filter(s => s.available),
        totalSlots: slots.length,
        bookedSlots: slots.filter(s => !s.available).length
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
