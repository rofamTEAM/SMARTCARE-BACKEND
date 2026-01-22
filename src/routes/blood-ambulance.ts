import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { z } from 'zod';
import { Gender } from '../schemas/user';

const bloodBankStatusSchema = z.object({
  bloodGroup: z.string(),
  status: z.string(),
});

const bloodDonorSchema = z.object({
  donorName: z.string(),
  age: z.string().optional(),
  month: z.string().optional(),
  bloodGroup: z.string().optional(),
  gender: Gender.optional(),
  fatherName: z.string().optional(),
  address: z.string().optional(),
  contactNo: z.string().optional(),
});

const bloodDonorCycleSchema = z.object({
  institution: z.string().optional(),
  lot: z.string().optional(),
  bagNo: z.string().optional(),
  quantity: z.string().optional(),
  donateDate: z.string().datetime(),
});

const bloodIssueSchema = z.object({
  billNo: z.string(),
  dateOfIssue: z.string().datetime().optional(),
  receiveTo: z.string().optional(),
  bloodGroup: z.string().optional(),
  gender: Gender.optional(),
  doctor: z.string().optional(),
  institution: z.string().optional(),
  technician: z.string().optional(),
  amount: z.number().optional(),
  donorName: z.string().optional(),
  lot: z.string().optional(),
  bagNo: z.string().optional(),
  remark: z.string().optional(),
});

const ambulanceCallSchema = z.object({
  billNo: z.string(),
  patientName: z.string().optional(),
  contactNo: z.string().optional(),
  address: z.string().optional(),
  vehicleNo: z.string().optional(),
  vehicleModel: z.string().optional(),
  driver: z.string(),
  amount: z.number().optional(),
  date: z.string().datetime(),
});

type BloodBankStatusInput = z.infer<typeof bloodBankStatusSchema>;
type BloodDonorInput = z.infer<typeof bloodDonorSchema>;
type BloodDonorCycleInput = z.infer<typeof bloodDonorCycleSchema>;
type BloodIssueInput = z.infer<typeof bloodIssueSchema>;
type AmbulanceCallInput = z.infer<typeof ambulanceCallSchema>;

const router = express.Router();

router.use(authenticateToken);

// BLOOD BANK ROUTES

// Get blood bank inventory status
router.get('/blood-bank/status', async (req, res) => {
  try {
    const status = await prisma.bloodBankStatus.findMany({
      orderBy: { bloodGroup: 'asc' }
    });

    res.json({ success: true, data: status });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch blood bank status' } });
  }
});

// Update blood bank status
router.post('/blood-bank/status',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'LAB_TECHNICIAN'),
  validate(bloodBankStatusSchema),
  async (req: express.Request<{}, {}, BloodBankStatusInput>, res) => {
    try {
      const statusData = req.body;

      const status = await prisma.bloodBankStatus.create({
        data: statusData
      });

      res.status(201).json({ success: true, data: status, message: 'Blood bank status updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update blood bank status' } });
    }
  }
);

// Get blood donors
router.get('/blood-bank/donors', async (req, res) => {
  try {
    const { bloodGroup, gender, page = '1', limit = '10' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (bloodGroup) where.bloodGroup = bloodGroup;
    if (gender) where.gender = gender;

    const [donors, total] = await Promise.all([
      prisma.bloodDonor.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          donorCycles: {
            take: 5,
            orderBy: { donateDate: 'desc' }
          }
        }
      }),
      prisma.bloodDonor.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        donors,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch blood donors' } });
  }
});

// Get donor by ID
router.get('/blood-bank/donors/:id', async (req, res) => {
  try {
    const donor = await prisma.bloodDonor.findUnique({
      where: { id: req.params.id },
      include: {
        donorCycles: {
          orderBy: { donateDate: 'desc' }
        }
      }
    });

    if (!donor) {
      return res.status(404).json({ success: false, error: { message: 'Blood donor not found' } });
    }

    res.json({ success: true, data: donor });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch blood donor' } });
  }
});

// Register blood donor
router.post('/blood-bank/donors',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'LAB_TECHNICIAN', 'NURSE'),
  validate(bloodDonorSchema),
  async (req: express.Request<{}, {}, BloodDonorInput>, res) => {
    try {
      const donorData = req.body;

      const donor = await prisma.bloodDonor.create({
        data: donorData
      });

      res.status(201).json({ success: true, data: donor, message: 'Blood donor registered successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to register blood donor' } });
    }
  }
);

// Add donation cycle
router.post('/blood-bank/donors/:id/cycles',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'LAB_TECHNICIAN', 'NURSE'),
  validate(bloodDonorCycleSchema),
  async (req: express.Request<{ id: string }, {}, BloodDonorCycleInput>, res) => {
    try {
      const cycleData = req.body;

      const cycle = await prisma.bloodDonorCycle.create({
        data: {
          ...cycleData,
          bloodDonorId: req.params.id,
          donateDate: new Date(cycleData.donateDate)
        }
      });

      res.status(201).json({ success: true, data: cycle, message: 'Donation cycle added successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to add donation cycle' } });
    }
  }
);

// Get blood issue records
router.get('/blood-bank/issues', async (req, res) => {
  try {
    const { page = '1', limit = '10', bloodGroup, startDate, endDate } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (bloodGroup) where.bloodGroup = bloodGroup;
    if (startDate && endDate) {
      where.dateOfIssue = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [issues, total] = await Promise.all([
      prisma.bloodIssue.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          },
          generatedByUser: {
            select: { name: true }
          }
        }
      }),
      prisma.bloodIssue.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        issues,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch blood issues' } });
  }
});

// Issue blood
router.post('/blood-bank/issues',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'LAB_TECHNICIAN', 'DOCTOR'),
  validate(bloodIssueSchema),
  async (req: express.Request<{}, {}, BloodIssueInput>, res) => {
    try {
      const issueData = req.body;
      const userId = (req as any).user.id;

      const issue = await prisma.bloodIssue.create({
        data: {
          ...issueData,
          dateOfIssue: issueData.dateOfIssue ? new Date(issueData.dateOfIssue) : null,
          generatedBy: userId
        },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          }
        }
      });

      res.status(201).json({ success: true, data: issue, message: 'Blood issued successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to issue blood' } });
    }
  }
);

// AMBULANCE ROUTES

// Get ambulance calls
router.get('/ambulance/calls', async (req, res) => {
  try {
    const { page = '1', limit = '10', startDate, endDate } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [calls, total] = await Promise.all([
      prisma.ambulanceCall.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          },
          generatedByUser: {
            select: { name: true }
          }
        }
      }),
      prisma.ambulanceCall.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        calls,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch ambulance calls' } });
  }
});

// Create ambulance call
router.post('/ambulance/calls',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'RECEPTIONIST', 'NURSE'),
  validate(ambulanceCallSchema),
  async (req: express.Request<{}, {}, AmbulanceCallInput>, res) => {
    try {
      const callData = req.body;
      const userId = (req as any).user.id;

      const call = await prisma.ambulanceCall.create({
        data: {
          ...callData,
          date: new Date(callData.date),
          generatedBy: userId
        },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          }
        }
      });

      res.status(201).json({ success: true, data: call, message: 'Ambulance call created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create ambulance call' } });
    }
  }
);

// Update ambulance call
router.put('/ambulance/calls/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'RECEPTIONIST'),
  async (req, res) => {
    try {
      const callData = req.body;

      const call = await prisma.ambulanceCall.update({
        where: { id: req.params.id },
        data: {
          ...callData,
          date: callData.date ? new Date(callData.date) : undefined,
        },
        include: {
          patient: {
            select: { patientName: true, mobileNo: true }
          }
        }
      });

      res.json({ success: true, data: call, message: 'Ambulance call updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update ambulance call' } });
    }
  }
);

export default router;