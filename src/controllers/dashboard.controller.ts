import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ApiResponse } from '../types/api.types';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get all stats in parallel
    const [
      totalPatients,
      totalStaff,
      activeDoctors,
      todayAppointments,
      totalRevenue,
      pendingTests,
      bedOccupancy,
      pendingBills,
      bloodUnits
    ] = await Promise.all([
      prisma.patients.count().catch(() => 0),
      prisma.staff.count().catch(() => 0),
      prisma.staff.count({ where: { designation: 'Doctor' } }).catch(() => 0),
      (prisma as any).appointments.count({
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59, 999))
          }
        }
      }).catch(() => 0),
      (prisma as any).billing.aggregate({
        _sum: { amount: true }
      }).catch(() => ({ _sum: { amount: 0 } })),
      (prisma as any).pathology_tests.count({
        where: { status: 'pending' }
      }).catch(() => 0),
      (prisma as any).beds.count({
        where: { status: 'occupied' }
      }).catch(() => 0),
      (prisma as any).billing.count({
        where: { status: 'pending' }
      }).catch(() => 0),
      (prisma as any).blood_bank.aggregate({
        _sum: { units: true }
      }).catch(() => ({ _sum: { units: 0 } }))
    ]);

    const totalBeds = await (prisma as any).beds.count().catch(() => 100);
    const bedOccupancyPercent = totalBeds > 0 ? Math.round((bedOccupancy / totalBeds) * 100) : 0;

    res.json({
      success: true,
      data: {
        totalPatients,
        totalStaff,
        activeDoctors,
        todayAppointments,
        totalRevenue: totalRevenue._sum?.amount || 0,
        pendingTests,
        bedOccupancy: bedOccupancyPercent,
        pendingBills,
        bloodUnits: bloodUnits._sum?.units || 0,
        bloodUnitTarget: 100,
        timestamp: new Date().toISOString()
      }
    } as ApiResponse);
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};

export const getRecentActivities = async (req: Request, res: Response): Promise<void> => {
  try {
    const [recentPatients, recentAppointments] = await Promise.all([
      prisma.patients.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        select: { id: true, patient_name: true, created_at: true }
      }).catch(() => []),
      (prisma as any).appointments.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        select: { id: true, patient_name: true, doctor: true, date: true }
      }).catch(() => [])
    ]);

    const activities = [
      ...recentPatients.map((p: any) => ({
        id: `patient-${p.id}`,
        type: 'patient_registration',
        description: `New patient registered: ${p.patient_name}`,
        timestamp: p.created_at
      })),
      ...recentAppointments.map((a: any) => ({
        id: `appointment-${a.id}`,
        type: 'appointment_created',
        description: `Appointment scheduled with ${a.doctor} for ${a.patient_name}`,
        timestamp: a.date
      }))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    res.json({
      success: true,
      data: {
        activities: activities.slice(0, 10),
        total: activities.length,
        timestamp: new Date().toISOString()
      }
    } as ApiResponse);
  } catch (error) {
    console.error('Recent activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent activities',
      error: error instanceof Error ? error.message : 'Unknown error'
    } as ApiResponse);
  }
};