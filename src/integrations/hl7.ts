/**
 * HL7 v2.x Message Builder & Parser
 * Health Level Seven — standard for clinical data exchange between systems.
 * Implements the most common message types used in hospital workflows:
 *   ADT (Admissions/Discharge/Transfer)
 *   ORM (Order Messages — lab/radiology)
 *   ORU (Observation Result — lab results)
 *   SIU (Scheduling — appointments)
 */

/** Generate a unique message control ID */
function msgId(): string {
  return `MSG${Date.now()}`;
}

/** Format a date to HL7 DTM format: YYYYMMDDHHMMSS */
function hl7Date(d: Date = new Date()): string {
  return d.toISOString().replace(/[^0-9]/g, '').slice(0, 14);
}

/** Escape special HL7 characters in a field value */
function esc(val: string | undefined | null): string {
  if (!val) return '';
  return val
    .replace(/\\/g, '\\E\\')
    .replace(/\|/g, '\\F\\')
    .replace(/\^/g, '\\S\\')
    .replace(/&/g, '\\T\\')
    .replace(/~/g, '\\R\\');
}

/** Build the MSH (Message Header) segment */
function msh(msgType: string, triggerEvent: string, facilityName: string): string {
  return [
    'MSH',
    '^~\\&',
    'HMS',                    // Sending application
    esc(facilityName),        // Sending facility
    '',                       // Receiving application
    '',                       // Receiving facility
    hl7Date(),                // Date/time of message
    '',                       // Security
    `${msgType}^${triggerEvent}^${msgType}_${triggerEvent}`,
    msgId(),                  // Message control ID
    'P',                      // Processing ID (P=Production, T=Test)
    '2.5'                     // HL7 version
  ].join('|');
}

export interface HL7Patient {
  id: string;
  name: string;
  dob?: string;
  gender?: string;
  address?: string;
  phone?: string;
}

export interface HL7Visit {
  visitId: string;
  admitDate?: string;
  dischargeDate?: string;
  patientClass: 'I' | 'O' | 'E'; // Inpatient/Outpatient/Emergency
  location?: string;
  doctor?: string;
}

// ─── ADT Messages (Admission, Discharge, Transfer) ───────────────────────────

/**
 * Build ADT^A01 — Patient Admission message
 * Sent when a patient is admitted (IPD)
 */
export function buildAdmitMessage(patient: HL7Patient, visit: HL7Visit, facility: string): string {
  const segments = [
    msh('ADT', 'A01', facility),
    // EVN — Event type
    `EVN|A01|${hl7Date()}`,
    // PID — Patient identification
    `PID|1||${esc(patient.id)}^^^HMS||${esc(patient.name)}||${esc(patient.dob)}|${esc(patient.gender)}|||${esc(patient.address)}||${esc(patient.phone)}`,
    // PV1 — Patient visit
    `PV1|1|${visit.patientClass}|${esc(visit.location)}||||${esc(visit.doctor)}|||||||||||${esc(visit.visitId)}|||||||||||||||||||||||${esc(visit.admitDate)}`
  ];
  return segments.join('\r');
}

/**
 * Build ADT^A03 — Patient Discharge message
 */
export function buildDischargeMessage(patient: HL7Patient, visit: HL7Visit, facility: string): string {
  const segments = [
    msh('ADT', 'A03', facility),
    `EVN|A03|${hl7Date()}`,
    `PID|1||${esc(patient.id)}^^^HMS||${esc(patient.name)}||${esc(patient.dob)}|${esc(patient.gender)}`,
    `PV1|1|${visit.patientClass}|${esc(visit.location)}||||${esc(visit.doctor)}|||||||||||${esc(visit.visitId)}|||||||||||||||||||||||${esc(visit.admitDate)}||||||${esc(visit.dischargeDate)}`
  ];
  return segments.join('\r');
}

/**
 * Build ADT^A08 — Patient Information Update
 */
export function buildUpdateMessage(patient: HL7Patient, facility: string): string {
  const segments = [
    msh('ADT', 'A08', facility),
    `EVN|A08|${hl7Date()}`,
    `PID|1||${esc(patient.id)}^^^HMS||${esc(patient.name)}||${esc(patient.dob)}|${esc(patient.gender)}|||${esc(patient.address)}||${esc(patient.phone)}`
  ];
  return segments.join('\r');
}

// ─── ORM Messages (Orders) ────────────────────────────────────────────────────

export interface HL7Order {
  orderId: string;
  testCode: string;
  testName: string;
  orderDate?: string;
  priority?: 'R' | 'S' | 'A'; // Routine/Stat/ASAP
  orderingDoctor?: string;
  notes?: string;
}

/**
 * Build ORM^O01 — Lab/Radiology Order message
 */
export function buildOrderMessage(patient: HL7Patient, order: HL7Order, facility: string): string {
  const segments = [
    msh('ORM', 'O01', facility),
    `PID|1||${esc(patient.id)}^^^HMS||${esc(patient.name)}||${esc(patient.dob)}|${esc(patient.gender)}`,
    `ORC|NW|${esc(order.orderId)}||||||||||${esc(order.orderingDoctor)}`,
    `OBR|1|${esc(order.orderId)}||${esc(order.testCode)}^${esc(order.testName)}|||${esc(order.orderDate)}|||||||||${esc(order.orderingDoctor)}||||||||${order.priority || 'R'}`
  ];
  return segments.join('\r');
}

// ─── ORU Messages (Results) ───────────────────────────────────────────────────

export interface HL7Result {
  orderId: string;
  testCode: string;
  testName: string;
  observationId: string;
  value: string;
  units?: string;
  referenceRange?: string;
  abnormalFlag?: 'N' | 'H' | 'L' | 'A'; // Normal/High/Low/Abnormal
  resultDate?: string;
  status?: 'F' | 'P'; // Final/Preliminary
}

/**
 * Build ORU^R01 — Observation Result (lab/radiology result)
 */
export function buildResultMessage(patient: HL7Patient, result: HL7Result, facility: string): string {
  const segments = [
    msh('ORU', 'R01', facility),
    `PID|1||${esc(patient.id)}^^^HMS||${esc(patient.name)}||${esc(patient.dob)}|${esc(patient.gender)}`,
    `OBR|1|${esc(result.orderId)}||${esc(result.testCode)}^${esc(result.testName)}|||${esc(result.resultDate)}`,
    `OBX|1|ST|${esc(result.observationId)}^${esc(result.testName)}||${esc(result.value)}|${esc(result.units)}|${esc(result.referenceRange)}|${result.abnormalFlag || 'N'}|||${result.status || 'F'}|||${esc(result.resultDate)}`
  ];
  return segments.join('\r');
}

// ─── SIU Messages (Scheduling) ────────────────────────────────────────────────

export interface HL7Appointment {
  appointmentId: string;
  startDate: string;
  duration?: number; // minutes
  doctor?: string;
  location?: string;
  reason?: string;
}

/**
 * Build SIU^S12 — Appointment Notification (new booking)
 */
export function buildAppointmentMessage(patient: HL7Patient, appt: HL7Appointment, facility: string): string {
  const segments = [
    msh('SIU', 'S12', facility),
    `SCH|${esc(appt.appointmentId)}||||||${esc(appt.reason)}|||${appt.duration || 30}^min||||${esc(appt.startDate)}`,
    `PID|1||${esc(patient.id)}^^^HMS||${esc(patient.name)}||${esc(patient.dob)}|${esc(patient.gender)}`,
    `AIG|1||${esc(appt.doctor)}^${esc(appt.doctor)}^^^^^^^STAFF`,
    `AIL|1||${esc(appt.location)}^${esc(appt.location)}`
  ];
  return segments.join('\r');
}

// ─── Parser ───────────────────────────────────────────────────────────────────

/** Parse an HL7 v2 message string into a structured object */
export function parseHL7Message(raw: string): Record<string, string[][]> {
  const result: Record<string, string[][]> = {};
  const lines = raw.split(/\r|\n/).filter(Boolean);

  for (const line of lines) {
    const fields = line.split('|');
    const segName = fields[0];
    if (!result[segName]) result[segName] = [];
    result[segName].push(fields.map(f => f));
  }

  return result;
}

/** Extract a specific field from a parsed HL7 message */
export function getField(parsed: Record<string, string[][]>, segment: string, fieldIndex: number, segmentIndex = 0): string {
  return parsed[segment]?.[segmentIndex]?.[fieldIndex] || '';
}
