/**
 * Biometric Time & Attendance Integration
 * Supports ZKTeco devices (most common in East Africa) via their push SDK.
 *
 * ZKTeco devices push attendance logs to a configured server URL via HTTP.
 * This module:
 *   1. Receives push data from ZKTeco devices
 *   2. Provides a REST API to query/manage device data
 *   3. Syncs biometric punches to StaffAttendance records in the DB
 *
 * ZKTeco Push SDK docs: https://www.zkteco.com/en/product_detail/ZKBioSecurity.html
 */
import axios from 'axios';

const ZKTECO_BASE_URL = process.env.ZKTECO_BASE_URL || 'http://192.168.1.201:8088';
const ZKTECO_TOKEN = process.env.ZKTECO_TOKEN || '';

function zkHeaders() {
  return { Authorization: `Token ${ZKTECO_TOKEN}`, 'Content-Type': 'application/json' };
}

// ─── Device Management ────────────────────────────────────────────────────────

/** Get all registered devices */
export async function getDevices() {
  const { data } = await axios.get(`${ZKTECO_BASE_URL}/iclock/api/terminals/`, {
    headers: zkHeaders()
  });
  return data;
}

/** Get a single device by serial number */
export async function getDevice(sn: string) {
  const { data } = await axios.get(`${ZKTECO_BASE_URL}/iclock/api/terminals/${sn}/`, {
    headers: zkHeaders()
  });
  return data;
}

// ─── Employee Sync ────────────────────────────────────────────────────────────

export interface BiometricEmployee {
  emp_code: string;   // Staff employee ID
  first_name: string;
  last_name?: string;
  department?: string;
  card_no?: string;
}

/** Register/sync an employee to the ZKTeco device */
export async function syncEmployee(employee: BiometricEmployee) {
  const { data } = await axios.post(`${ZKTECO_BASE_URL}/personnel/api/employees/`, employee, {
    headers: zkHeaders()
  });
  return data;
}

/** Delete an employee from the device (e.g. on termination) */
export async function removeEmployee(empCode: string) {
  await axios.delete(`${ZKTECO_BASE_URL}/personnel/api/employees/${empCode}/`, {
    headers: zkHeaders()
  });
}

// ─── Attendance Logs ──────────────────────────────────────────────────────────

export interface AttendanceLog {
  emp_code: string;
  punch_time: string;   // ISO datetime
  punch_state: string;  // '0'=Check-in, '1'=Check-out, '4'=Break-out, '5'=Break-in
  terminal_sn?: string;
}

/** Fetch attendance logs from ZKTeco server */
export async function getAttendanceLogs(params?: {
  start_time?: string;
  end_time?: string;
  emp_code?: string;
  page?: number;
}) {
  const { data } = await axios.get(`${ZKTECO_BASE_URL}/iclock/api/transactions/`, {
    headers: zkHeaders(),
    params: {
      start_time: params?.start_time,
      end_time: params?.end_time,
      emp_code: params?.emp_code,
      page: params?.page || 1,
      page_size: 100
    }
  });
  return data;
}

// ─── Push Receiver ────────────────────────────────────────────────────────────

/** Parse a raw ZKTeco push payload into structured attendance logs */
export function parsePushPayload(body: any): AttendanceLog[] {
  // ZKTeco sends: { table: 'ATTLOG', Stamp: '...', data: 'EmpCode\tDateTime\tStatus\n...' }
  if (body?.table !== 'ATTLOG' || !body?.data) return [];

  return body.data
    .trim()
    .split('\n')
    .map((line: string) => {
      const parts = line.split('\t');
      return {
        emp_code: parts[0],
        punch_time: parts[1],
        punch_state: parts[2] || '0',
        terminal_sn: body.SN
      };
    })
    .filter((log: AttendanceLog) => log.emp_code && log.punch_time);
}

/** Map ZKTeco punch_state to a human-readable label */
export function punchStateLabel(state: string): string {
  const map: Record<string, string> = {
    '0': 'Check-In',
    '1': 'Check-Out',
    '4': 'Break-Out',
    '5': 'Break-In',
    '255': 'Other'
  };
  return map[state] || 'Unknown';
}
