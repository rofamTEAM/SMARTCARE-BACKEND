import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { sendSms, smsTemplates } from '../integrations/sms';

const prisma = new PrismaClient();

/** POST /api/v1/sms/send — send custom SMS */
export const sendCustomSms = async (req: Request, res: Response) => {
  try {
    const { to, message } = req.body;
    if (!to || !message) {
      res.status(400).json({ success: false, message: 'to and message are required' });
      return;
    }
    const result = await sendSms({ to, message });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send SMS', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sms/bulk — send bulk SMS to a list */
export const sendBulkSms = async (req: Request, res: Response) => {
  try {
    const { recipients, message } = req.body;
    if (!recipients?.length || !message) {
      res.status(400).json({ success: false, message: 'recipients array and message are required' });
      return;
    }
    const result = await sendSms({ to: recipients, message });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send bulk SMS', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sms/appointment-reminder — send appointment reminder */
export const sendAppointmentReminder = async (req: Request, res: Response) => {
  try {
    const { patientId, appointmentId } = req.body;

    const appointment = await prisma.appointment.findUnique({ where: { id: parseInt(appointmentId) } });
    if (!appointment) { res.status(404).json({ success: false, message: 'Appointment not found' }); return; }

    const patient = await prisma.patients.findUnique({ where: { id: parseInt(patientId) } });
    if (!patient?.mobileno) { res.status(400).json({ success: false, message: 'Patient has no phone number' }); return; }

    const message = smsTemplates.appointmentReminder(
      patient.patient_name || 'Patient',
      appointment.date?.toLocaleDateString() || 'scheduled date',
      appointment.doctor || 'your doctor'
    );

    const result = await sendSms({ to: `+${patient.mobileno.replace(/^\+/, '')}`, message });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send reminder', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sms/lab-result — notify patient that lab result is ready */
export const sendLabResultNotification = async (req: Request, res: Response) => {
  try {
    const { patientId, testName } = req.body;

    const patient = await prisma.patients.findUnique({ where: { id: parseInt(patientId) } });
    if (!patient?.mobileno) { res.status(400).json({ success: false, message: 'Patient has no phone number' }); return; }

    const message = smsTemplates.labResultReady(patient.patient_name || 'Patient', testName);
    const result = await sendSms({ to: `+${patient.mobileno.replace(/^\+/, '')}`, message });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send notification', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/sms/bill-ready — notify patient that bill is ready */
export const sendBillNotification = async (req: Request, res: Response) => {
  try {
    const { patientId, amount, billNo } = req.body;

    const patient = await prisma.patients.findUnique({ where: { id: parseInt(patientId) } });
    if (!patient?.mobileno) { res.status(400).json({ success: false, message: 'Patient has no phone number' }); return; }

    const message = smsTemplates.billReady(patient.patient_name || 'Patient', Number(amount), billNo);
    const result = await sendSms({ to: `+${patient.mobileno.replace(/^\+/, '')}`, message });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send bill notification', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
