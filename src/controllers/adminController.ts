import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { AuthRequest, ApiResponse, DashboardStats, SearchQuery } from '../types';

class AdminController {
  async getDashboardStats(req: AuthRequest, res: Response<ApiResponse<DashboardStats>>) {
    try {
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0));
      const endOfDay = new Date(today.setHours(23, 59, 59, 999));

      const [
        totalPatients,
        totalStaff,
        todayAppointments,
        totalRevenue,
        opdPatients,
        ipdPatients,
        availableBeds,
        totalBeds
      ] = await Promise.all([
        prisma.patient.count({ where: { isActive: true } }),
        prisma.staff.count(),
        prisma.appointment.count({
          where: {
            dateTime: { gte: startOfDay, lt: endOfDay }
          }
        }),
        prisma.payment.aggregate({
          _sum: { amount: true },
          where: { status: 'COMPLETED' }
        }),
        prisma.opdDetails.count(),
        prisma.ipdDetails.count({ where: { discharged: 'no' } }),
        prisma.bed.count({ where: { isActive: true } }),
        prisma.bed.count()
      ]);

      const bedOccupancy = totalBeds > 0 
        ? ((totalBeds - availableBeds) / totalBeds * 100).toFixed(1)
        : '0';

      res.json({
        success: true,
        data: {
          totalPatients,
          totalStaff,
          todayAppointments,
          totalRevenue: totalRevenue._sum.amount || 0,
          opdPatients,
          ipdPatients,
          availableBeds,
          totalBeds,
          bedOccupancy
        }
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async createStaff(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { email, password, name, role, ...staffData } = req.body;
      
      const hashedPassword = await bcrypt.hash(password, 12);
      
      const user = await prisma.user.create({
        data: { email, password: hashedPassword, name, role }
      });

      const staff = await prisma.staff.create({
        data: {
          userId: user.id,
          employeeId: staffData.employeeId || `EMP-${Date.now()}`,
          ...staffData
        },
        include: { user: true }
      });

      res.status(201).json({ success: true, data: staff });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async getStaff(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { page = '1', limit = '10', search, department, role }: SearchQuery & {
        department?: string;
        role?: string;
      } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {
        ...(search && {
          OR: [
            { user: { name: { contains: search, mode: 'insensitive' as const } } },
            { employeeId: { contains: search, mode: 'insensitive' as const } }
          ]
        }),
        ...(department && { department }),
        ...(role && { user: { role } })
      };

      const [staff, total] = await Promise.all([
        prisma.staff.findMany({
          where,
          include: { 
            user: { 
              select: { id: true, name: true, email: true, role: true, isActive: true } 
            } 
          },
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' }
        }),
        prisma.staff.count({ where })
      ]);

      res.json({
        success: true,
        data: staff,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async updateStaff(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { id } = req.params;
      const { email, name, role, ...staffData } = req.body;

      const staff = await prisma.staff.update({
        where: { id },
        data: {
          ...staffData,
          user: {
            update: { email, name, role }
          }
        },
        include: { user: true }
      });

      res.json({ success: true, data: staff });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async deleteStaff(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { id } = req.params;
      
      await prisma.staff.delete({ where: { id } });
      
      res.json({ success: true, message: 'Staff deleted successfully' });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async createPatient(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const patient = await prisma.patient.create({
        data: {
          ...req.body,
          createdById: req.user.id
        }
      });

      res.status(201).json({ success: true, data: patient });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async getPatients(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { page = '1', limit = '10', search, gender, bloodGroup }: SearchQuery & {
        gender?: string;
        bloodGroup?: string;
      } = req.query;
      
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {
        isActive: true,
        ...(search && {
          OR: [
            { patientName: { contains: search, mode: 'insensitive' as const } },
            { mobileNo: { contains: search } },
            { email: { contains: search, mode: 'insensitive' as const } }
          ]
        }),
        ...(gender && { gender }),
        ...(bloodGroup && { bloodGroup })
      };

      const [patients, total] = await Promise.all([
        prisma.patient.findMany({
          where,
          skip,
          take: parseInt(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                appointments: true,
                medicalRecords: true
              }
            }
          }
        }),
        prisma.patient.count({ where })
      ]);

      res.json({
        success: true,
        data: patients,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async updatePatient(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { id } = req.params;
      
      const patient = await prisma.patient.update({
        where: { id },
        data: req.body
      });

      res.json({ success: true, data: patient });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async deletePatient(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { id } = req.params;
      
      await prisma.patient.update({
        where: { id },
        data: { isActive: false }
      });
      
      res.json({ success: true, message: 'Patient deactivated successfully' });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async createAppointment(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const appointment = await prisma.appointment.create({
        data: {
          ...req.body,
          appointmentNo: `APP-${Date.now()}`,
          createdById: req.user.id
        },
        include: { patient: true }
      });

      res.status(201).json({ success: true, data: appointment });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async getAppointments(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { page = '1', limit = '10', date, status, doctorId } = req.query as {
        page?: string;
        limit?: string;
        date?: string;
        status?: string;
        doctorId?: string;
      };
      
      const skip = (parseInt(page) - 1) * parseInt(limit);

      const where = {
        ...(date && {
          dateTime: {
            gte: new Date(date),
            lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
          }
        }),
        ...(status && { appointmentStatus: status }),
        ...(doctorId && { doctor: doctorId })
      };

      const [appointments, total] = await Promise.all([
        prisma.appointment.findMany({
          where,
          include: { patient: true },
          skip,
          take: parseInt(limit),
          orderBy: { dateTime: 'desc' }
        }),
        prisma.appointment.count({ where })
      ]);

      res.json({
        success: true,
        data: appointments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async updateAppointment(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { id } = req.params;
      
      const appointment = await prisma.appointment.update({
        where: { id },
        data: req.body,
        include: { patient: true }
      });

      res.json({ success: true, data: appointment });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async createDepartment(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const department = await prisma.department.create({
        data: req.body
      });

      res.status(201).json({ success: true, data: department });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async getDepartments(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const departments = await prisma.department.findMany({
        where: { isActive: true },
        orderBy: { departmentName: 'asc' }
      });

      res.json({ success: true, data: departments });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async updateDepartment(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const { id } = req.params;
      
      const department = await prisma.department.update({
        where: { id },
        data: req.body
      });

      res.json({ success: true, data: department });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async getSettings(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const settings = await prisma.generalSettings.findFirst();
      res.json({ success: true, data: settings });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  async updateSettings(req: AuthRequest, res: Response<ApiResponse>) {
    try {
      const settings = await prisma.generalSettings.upsert({
        where: { id: 1 },
        update: req.body,
        create: { id: 1, ...req.body }
      });

      res.json({ success: true, data: settings });
    } catch (error) {
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }
}

export default new AdminController();