import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  getDevices, getDevice, syncEmployee, removeEmployee,
  getAttendanceLogs, parsePushPayload, punchStateLabel,
  BiometricEmployee
} from '../integrations/biometric';

const prisma = new PrismaClient();

/** GET /api/v1/biometric/devices — list all registered ZKTeco devices */
export const listDevices = async (req: Request, res: Response) => {
  try {
    const data = await getDevices();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch devices', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/biometric/devices/:sn — get a specific device */
export const getDeviceInfo = async (req: Request, res: Response) => {
  try {
    const data = await getDevice(req.params.sn);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch device', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/biometric/sync-employee — sync a staff member to the device */
export const syncStaffToDevice = async (req: Request, res: Response) => {
  try {
    const staff = await prisma.staff.findUnique({ where: { id: parseInt(req.body.staffId) } });
    if (!staff) { res.status(404).json({ success: false, message: 'Staff not found' }); return; }

    const employee: BiometricEmployee = {
      emp_code: staff.employee_id,
      first_name: staff.name || staff.employee_id,
      last_name: staff.surname || undefined,
      department: staff.department || undefined
    };

    const result = await syncEmployee(employee);
    res.json({ success: true, message: 'Staff synced to biometric device', data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to sync staff', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** DELETE /api/v1/biometric/employees/:empCode — remove employee from device */
export const removeStaffFromDevice = async (req: Request, res: Response) => {
  try {
    await removeEmployee(req.params.empCode);
    res.json({ success: true, message: 'Employee removed from device' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove employee', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/biometric/logs — fetch attendance logs from ZKTeco */
export const fetchLogs = async (req: Request, res: Response) => {
  try {
    const { start_time, end_time, emp_code, page } = req.query as Record<string, string>;
    const data = await getAttendanceLogs({ start_time, end_time, emp_code, page: page ? parseInt(page) : 1 });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch attendance logs', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/**
 * POST /api/v1/biometric/push — ZKTeco device push endpoint
 * Devices call this URL automatically when attendance is recorded.
 * No auth required (device uses its own token in the URL or header).
 */
export const receivePush = async (req: Request, res: Response) => {
  try {
    const logs = parsePushPayload(req.body);

    if (!logs.length) {
      res.send('OK');
      return;
    }

    // For each punch, find the matching staff and create/update attendance
    for (const log of logs) {
      const staff = await prisma.staff.findFirst({ where: { employee_id: log.emp_code } });
      if (!staff) continue;

      const punchDate = new Date(log.punch_time);
      const dateOnly = new Date(punchDate.toISOString().slice(0, 10));

      // Find the attendance type (Check-In = 1, Check-Out = 2 by convention)
      const isCheckIn = log.punch_state === '0';
      const attendanceType = await (prisma as any).staff_attendance_type.findFirst({
        where: { key_value: isCheckIn ? 'present' : 'present' }
      });

      // Upsert attendance record for this staff on this date
      const existing = await (prisma as any).staff_attendance.findFirst({
        where: { staff_id: staff.id, date: dateOnly }
      });

      if (!existing) {
        await (prisma as any).staff_attendance.create({
          data: {
            staff_id: staff.id,
            date: dateOnly,
            staff_attendance_type_id: attendanceType?.id || 1,
            remark: `Auto: ${punchStateLabel(log.punch_state)} via ${log.terminal_sn || 'device'}`,
            is_active: 1,
            created_at: punchDate,
            updated_at: Math.floor(Date.now() / 1000)
          }
        });
      }
    }

    res.send('OK');
  } catch (error) {
    console.error('Biometric push error:', error);
    res.send('OK'); // Always respond OK to device
  }
};

/** POST /api/v1/biometric/sync-logs — manually pull and sync logs to DB */
export const syncLogsToDb = async (req: Request, res: Response) => {
  try {
    const { start_time, end_time } = req.body;
    const logsData = await getAttendanceLogs({ start_time, end_time });
    const logs = logsData?.data || [];

    let synced = 0;
    let skipped = 0;

    for (const log of logs) {
      const staff = await prisma.staff.findFirst({ where: { employee_id: log.emp_code } });
      if (!staff) { skipped++; continue; }

      const punchDate = new Date(log.punch_time);
      const dateOnly = new Date(punchDate.toISOString().slice(0, 10));

      const existing = await (prisma as any).staff_attendance.findFirst({
        where: { staff_id: staff.id, date: dateOnly }
      });

      if (!existing) {
        const attendanceType = await (prisma as any).staff_attendance_type.findFirst({
          where: { key_value: 'present' }
        });
        await (prisma as any).staff_attendance.create({
          data: {
            staff_id: staff.id,
            date: dateOnly,
            staff_attendance_type_id: attendanceType?.id || 1,
            remark: `Synced: ${punchStateLabel(log.punch_state)}`,
            is_active: 1,
            created_at: punchDate,
            updated_at: Math.floor(Date.now() / 1000)
          }
        });
        synced++;
      } else {
        skipped++;
      }
    }

    res.json({ success: true, message: `Sync complete: ${synced} created, ${skipped} skipped` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sync failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
