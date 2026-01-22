import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { staffCreateSchema, StaffCreateInput } from '../schemas/medical';

const router = express.Router();

router.use(authenticateToken);

// Get all staff members
router.get('/', async (req, res) => {
  try {
    const { page = '1', limit = '10', department, designation, search } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (department) where.department = { contains: department as string, mode: 'insensitive' };
    if (designation) where.designation = { contains: designation as string, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { user: { name: { contains: search as string, mode: 'insensitive' } } },
        { employeeId: { contains: search as string, mode: 'insensitive' } },
        { contactNo: { contains: search as string } }
      ];
    }

    const [staff, total] = await Promise.all([
      prisma.staff.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true, isActive: true }
          }
        }
      }),
      prisma.staff.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        staff,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch staff' } });
  }
});

// Get staff member by ID
router.get('/:id', async (req, res) => {
  try {
    const staff = await prisma.staff.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, isActive: true }
        },
        opdDetails: { take: 10, orderBy: { createdAt: 'desc' } },
        ipdDetails: { take: 10, orderBy: { createdAt: 'desc' } }
      }
    });

    if (!staff) {
      return res.status(404).json({ success: false, error: { message: 'Staff member not found' } });
    }

    res.json({ success: true, data: staff });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch staff member' } });
  }
});

// Create new staff member
router.post('/',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'HR_MANAGER'),
  validate(staffCreateSchema),
  async (req: express.Request<{}, {}, StaffCreateInput>, res) => {
    try {
      const staffData = req.body;

      // Check if employeeId already exists
      const existingStaff = await prisma.staff.findUnique({
        where: { employeeId: staffData.employeeId }
      });

      if (existingStaff) {
        return res.status(409).json({ success: false, error: { message: 'Employee ID already exists' } });
      }

      const staff = await prisma.staff.create({
        data: {
          ...staffData,
          dateOfBirth: staffData.dateOfBirth ? new Date(staffData.dateOfBirth) : null,
          dateOfJoining: staffData.dateOfJoining ? new Date(staffData.dateOfJoining) : null,
          dateOfLeaving: staffData.dateOfLeaving ? new Date(staffData.dateOfLeaving) : null,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true }
          }
        }
      });

      res.status(201).json({ success: true, data: staff, message: 'Staff member created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create staff member' } });
    }
  }
);

// Update staff member
router.put('/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'HR_MANAGER'),
  async (req, res) => {
    try {
      const staffData = req.body;

      const staff = await prisma.staff.update({
        where: { id: req.params.id },
        data: {
          ...staffData,
          dateOfBirth: staffData.dateOfBirth ? new Date(staffData.dateOfBirth) : undefined,
          dateOfJoining: staffData.dateOfJoining ? new Date(staffData.dateOfJoining) : undefined,
          dateOfLeaving: staffData.dateOfLeaving ? new Date(staffData.dateOfLeaving) : undefined,
        },
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true }
          }
        }
      });

      res.json({ success: true, data: staff, message: 'Staff member updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update staff member' } });
    }
  }
);

// Delete staff member
router.delete('/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'HR_MANAGER'),
  async (req, res) => {
    try {
      await prisma.staff.delete({
        where: { id: req.params.id }
      });

      res.json({ success: true, message: 'Staff member deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to delete staff member' } });
    }
  }
);

// Get appointments for a doctor
router.get('/:id/appointments', async (req, res) => {
  try {
    const { page = '1', limit = '10', status, date } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = { doctor: req.params.id };
    if (status) where.appointmentStatus = status;
    if (date) {
      const startDate = new Date(date as string);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      where.dateTime = { gte: startDate, lt: endDate };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      skip,
      take: parseInt(limit as string),
      orderBy: { dateTime: 'asc' },
      include: {
        patient: {
          select: { id: true, patientName: true, mobileNo: true, email: true }
        }
      }
    });

    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch appointments' } });
  }
});

// Get patients assigned to a doctor
router.get('/:id/patients', async (req, res) => {
  try {
    const { page = '1', limit = '10' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const patients = await prisma.patient.findMany({
      where: {
        OR: [
          { opdDetails: { some: { consultantDoctor: req.params.id } } },
          { ipdDetails: { some: { consultantDoctor: req.params.id } } }
        ]
      },
      skip,
      take: parseInt(limit as string),
      orderBy: { createdAt: 'desc' },
      include: {
        opdDetails: {
          where: { consultantDoctor: req.params.id },
          take: 1,
          orderBy: { createdAt: 'desc' }
        },
        ipdDetails: {
          where: { consultantDoctor: req.params.id },
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    res.json({ success: true, data: patients });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch patients' } });
  }
});

export default router;