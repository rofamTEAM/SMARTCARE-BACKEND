import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const [
      totalPatients,
      totalStaff,
      todayAppointments,
      totalIncome
    ] = await Promise.all([
      prisma.patients.count(),
      prisma.staff.count(),
      prisma.appointment.count({
        where: {
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999))
          }
        }
      }),
      prisma.income.aggregate({
        _sum: { amount: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        totalPatients,
        totalStaff,
        todayAppointments,
        totalIncome: totalIncome._sum.amount || 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
  }
};

export const getRecentActivities = async (req: Request, res: Response) => {
  try {
    const recentPatients = await prisma.patients.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { patientName: true, createdAt: true }
    });

    const recentAppointments = await prisma.appointment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { patientName: true, doctor: true, date: true }
    });

    res.json({
      success: true,
      data: {
        recentPatients,
        recentAppointments
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch recent activities' });
  }
};