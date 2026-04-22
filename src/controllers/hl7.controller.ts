import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  buildAdmitMessage, buildDischargeMessage, buildUpdateMessage,
  buildOrderMessage, buildResultMessage, buildAppointmentMessage,
  parseHL7Message, getField,
  HL7Patient, HL7Visit, HL7Order, HL7Result, HL7Appointment
} from '../integrations/hl7';

const prisma = new PrismaClient();
const FACILITY = process.env.HL7_FACILITY_NAME || 'HMS Hospital';

function patientToHL7(p: any): HL7Patient {
  return {
    id: String(p.id),
    name: p.patient_name || '',
    dob: p.dob ? new Date(p.dob).toISOString().slice(0, 10).replace(/-/g, '') : undefined,
    gender: p.gender?.charAt(0).toUpperCase(),
    address: p.address,
    phone: p.mobileno
  };
}

/** POST /api/v1/hl7/adt/admit — generate ADT^A01 for an IPD admission */
export const generateAdmitMessage = async (req: Request, res: Response) => {
  try {
    const ipd = await (prisma as any).ipd_details.findUnique({ where: { id: parseInt(req.params.ipdId || req.body.ipdId) } });
    if (!ipd) { res.status(404).json({ success: false, message: 'IPD record not found' }); return; }

    const patient = await prisma.patients.findUnique({ where: { id: ipd.patient_id } });
    if (!patient) { res.status(404).json({ success: false, message: 'Patient not found' }); return; }

    const visit: HL7Visit = {
      visitId: ipd.ipd_no,
      admitDate: new Date(ipd.date).toISOString().replace(/[^0-9]/g, '').slice(0, 14),
      patientClass: 'I',
      location: `${ipd.room}^${ipd.bed}`,
      doctor: String(ipd.cons_doctor)
    };

    const msg = buildAdmitMessage(patientToHL7(patient), visit, FACILITY);
    res.json({ success: true, data: { message: msg, segments: parseHL7Message(msg) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate ADT admit message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/hl7/adt/discharge — generate ADT^A03 for a discharge */
export const generateDischargeMessage = async (req: Request, res: Response) => {
  try {
    const ipd = await (prisma as any).ipd_details.findUnique({ where: { id: parseInt(req.params.ipdId || req.body.ipdId) } });
    if (!ipd) { res.status(404).json({ success: false, message: 'IPD record not found' }); return; }

    const patient = await prisma.patients.findUnique({ where: { id: ipd.patient_id } });
    if (!patient) { res.status(404).json({ success: false, message: 'Patient not found' }); return; }

    const visit: HL7Visit = {
      visitId: ipd.ipd_no,
      admitDate: new Date(ipd.date).toISOString().replace(/[^0-9]/g, '').slice(0, 14),
      dischargeDate: ipd.discharged_date ? new Date(ipd.discharged_date).toISOString().replace(/[^0-9]/g, '').slice(0, 14) : undefined,
      patientClass: 'I',
      location: `${ipd.room}^${ipd.bed}`,
      doctor: String(ipd.cons_doctor)
    };

    const msg = buildDischargeMessage(patientToHL7(patient), visit, FACILITY);
    res.json({ success: true, data: { message: msg, segments: parseHL7Message(msg) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate ADT discharge message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/hl7/adt/update — generate ADT^A08 for a patient update */
export const generateUpdateMessage = async (req: Request, res: Response) => {
  try {
    const patient = await prisma.patients.findUnique({ where: { id: parseInt(req.params.patientId || req.body.patientId) } });
    if (!patient) { res.status(404).json({ success: false, message: 'Patient not found' }); return; }

    const msg = buildUpdateMessage(patientToHL7(patient), FACILITY);
    res.json({ success: true, data: { message: msg, segments: parseHL7Message(msg) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate ADT update message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/hl7/orm/order — generate ORM^O01 for a lab/radiology order */
export const generateOrderMessage = async (req: Request, res: Response) => {
  try {
    const { patientId, orderId, testCode, testName, priority, orderingDoctor } = req.body;
    const patient = await prisma.patients.findUnique({ where: { id: parseInt(patientId) } });
    if (!patient) { res.status(404).json({ success: false, message: 'Patient not found' }); return; }

    const order: HL7Order = {
      orderId,
      testCode,
      testName,
      orderDate: new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14),
      priority: priority || 'R',
      orderingDoctor
    };

    const msg = buildOrderMessage(patientToHL7(patient), order, FACILITY);
    res.json({ success: true, data: { message: msg, segments: parseHL7Message(msg) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate ORM order message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/hl7/oru/result — generate ORU^R01 for a lab result */
export const generateResultMessage = async (req: Request, res: Response) => {
  try {
    const { patientId, orderId, testCode, testName, observationId, value, units, referenceRange, abnormalFlag } = req.body;
    const patient = await prisma.patients.findUnique({ where: { id: parseInt(patientId) } });
    if (!patient) { res.status(404).json({ success: false, message: 'Patient not found' }); return; }

    const result: HL7Result = {
      orderId, testCode, testName, observationId, value, units, referenceRange,
      abnormalFlag: abnormalFlag || 'N',
      resultDate: new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14),
      status: 'F'
    };

    const msg = buildResultMessage(patientToHL7(patient), result, FACILITY);
    res.json({ success: true, data: { message: msg, segments: parseHL7Message(msg) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate ORU result message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/hl7/siu/appointment — generate SIU^S12 for an appointment */
export const generateAppointmentMessage = async (req: Request, res: Response) => {
  try {
    const appointment = await prisma.appointment.findUnique({ where: { id: parseInt(req.body.appointmentId) } });
    if (!appointment) { res.status(404).json({ success: false, message: 'Appointment not found' }); return; }

    const patient = await prisma.patients.findUnique({ where: { id: appointment.patient_id } });
    if (!patient) { res.status(404).json({ success: false, message: 'Patient not found' }); return; }

    const appt: HL7Appointment = {
      appointmentId: appointment.appointment_no,
      startDate: appointment.date ? new Date(appointment.date).toISOString().replace(/[^0-9]/g, '').slice(0, 14) : '',
      doctor: appointment.doctor || undefined,
      reason: appointment.message || undefined
    };

    const msg = buildAppointmentMessage(patientToHL7(patient), appt, FACILITY);
    res.json({ success: true, data: { message: msg, segments: parseHL7Message(msg) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate SIU appointment message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/hl7/parse — parse an incoming HL7 message */
export const parseMessage = async (req: Request, res: Response) => {
  try {
    const { message } = req.body;
    if (!message) { res.status(400).json({ success: false, message: 'message field is required' }); return; }
    const parsed = parseHL7Message(message);
    res.json({ success: true, data: parsed });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to parse HL7 message', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
