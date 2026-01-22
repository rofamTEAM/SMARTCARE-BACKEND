import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { ipdCreateSchema, IpdCreateInput } from '../schemas/medical';
import { z } from 'zod';

const ipdPrescriptionSchema = z.object({
  medicine: z.string(),
  dosage: z.string(),
  instruction: z.string(),
});

const ipdChargeSchema = z.object({
  chargeId: z.string(),
  applyCharge: z.number(),
  date: z.string().datetime(),
});

const ipdPaymentSchema = z.object({
  paidAmount: z.number(),
  balanceAmount: z.number(),
  totalAmount: z.number(),
  paymentMode: z.string(),
  note: z.string().optional(),
  date: z.string().datetime(),
  document: z.string().optional(),
});

const ipdBillingSchema = z.object({
  discount: z.number().default(0),
  otherCharge: z.number().default(0),
  tax: z.number().default(0),
  grossTotal: z.number(),
  netAmount: z.number(),
  totalAmount: z.number(),
});

type IpdPrescriptionInput = z.infer<typeof ipdPrescriptionSchema>;
type IpdChargeInput = z.infer<typeof ipdChargeSchema>;
type IpdPaymentInput = z.infer<typeof ipdPaymentSchema>;
type IpdBillingInput = z.infer<typeof ipdBillingSchema>;

const router = express.Router();

router.use(authenticateToken);

// Get all IPD records
router.get('/', async (req, res) => {
  try {
    const { page = '1', limit = '10', discharged, bedGroupId, patientId, doctorId } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (discharged) where.discharged = discharged;
    if (bedGroupId) where.bedGroupId = bedGroupId;
    if (patientId) where.patientId = patientId;
    if (doctorId) where.consultantDoctor = doctorId;

    const [ipdRecords, total] = await Promise.all([
      prisma.ipdDetails.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          patient: {
            select: { id: true, patientName: true, mobileNo: true, email: true, bloodGroup: true }
          },
          doctor: {
            select: { id: true, user: { select: { name: true } }, department: true, designation: true }
          },
          bedGroup: {
            select: { id: true, name: true, floor: true }
          },
          prescriptions: { take: 5, orderBy: { createdAt: 'desc' } },
          billing: { take: 1, orderBy: { id: 'desc' } }
        }
      }),
      prisma.ipdDetails.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        ipdRecords,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch IPD records' } });
  }
});

// Get IPD record by ID
router.get('/:id', async (req, res) => {
  try {
    const ipdRecord = await prisma.ipdDetails.findUnique({
      where: { id: req.params.id },
      include: {
        patient: true,
        doctor: {
          include: { user: { select: { name: true, email: true } } }
        },
        bedGroup: true,
        prescriptions: { orderBy: { createdAt: 'desc' } },
        billing: { orderBy: { id: 'desc' } }
      }
    });

    if (!ipdRecord) {
      return res.status(404).json({ success: false, error: { message: 'IPD record not found' } });
    }

    res.json({ success: true, data: ipdRecord });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch IPD record' } });
  }
});

// Create IPD admission
router.post('/',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE'),
  validate(ipdCreateSchema),
  async (req: express.Request<{}, {}, IpdCreateInput>, res) => {
    try {
      const ipdData = req.body;
      const userId = (req as any).user.id;

      const ipdNo = `IPD-${Date.now()}`;

      const ipd = await prisma.ipdDetails.create({
        data: {
          ...ipdData,
          ipdNo,
          date: new Date(ipdData.date),
          createdById: userId
        },
        include: {
          patient: {
            select: { id: true, patientName: true, mobileNo: true, email: true }
          },
          doctor: {
            select: { id: true, user: { select: { name: true } }, department: true, designation: true }
          },
          bedGroup: {
            select: { id: true, name: true, floor: true }
          }
        }
      });

      res.status(201).json({ success: true, data: ipd, message: 'IPD admission created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create IPD admission' } });
    }
  }
);

// Update IPD record
router.put('/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'DOCTOR', 'NURSE'),
  async (req, res) => {
    try {
      const ipdData = req.body;

      const ipd = await prisma.ipdDetails.update({
        where: { id: req.params.id },
        data: {
          ...ipdData,
          date: ipdData.date ? new Date(ipdData.date) : undefined,
          dischargedDate: ipdData.dischargedDate ? new Date(ipdData.dischargedDate) : undefined,
        },
        include: {
          patient: {
            select: { id: true, patientName: true, mobileNo: true, email: true }
          },
          doctor: {
            select: { id: true, user: { select: { name: true } }, department: true }
          }
        }
      });

      res.json({ success: true, data: ipd, message: 'IPD record updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update IPD record' } });
    }
  }
);

// Discharge patient
router.put('/:id/discharge',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'DOCTOR'),
  async (req, res) => {
    try {
      const { discharged = 'yes', dischargedDate } = req.body;

      const ipd = await prisma.ipdDetails.update({
        where: { id: req.params.id },
        data: {
          discharged,
          dischargedDate: dischargedDate ? new Date(dischargedDate) : new Date(),
        },
        include: {
          patient: {
            select: { id: true, patientName: true, mobileNo: true, email: true }
          }
        }
      });

      res.json({ success: true, data: ipd, message: 'Patient discharged successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to discharge patient' } });
    }
  }
);

// Add IPD prescription
router.post('/:id/prescriptions',
  authorizeRoles('DOCTOR', 'ADMIN', 'SUPER_ADMIN'),
  validate(ipdPrescriptionSchema),
  async (req: express.Request<{ id: string }, {}, IpdPrescriptionInput>, res) => {
    try {
      const prescriptionData = req.body;

      const prescription = await prisma.ipdPrescription.create({
        data: {
          ...prescriptionData,
          ipdId: req.params.id
        }
      });

      res.status(201).json({ success: true, data: prescription, message: 'Prescription added successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to add prescription' } });
    }
  }
);

// Get IPD prescriptions
router.get('/:id/prescriptions', async (req, res) => {
  try {
    const prescriptions = await prisma.ipdPrescription.findMany({
      where: { ipdId: req.params.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch prescriptions' } });
  }
});

// Generate IPD bill
router.post('/:id/billing',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT'),
  validate(ipdBillingSchema),
  async (req: express.Request<{ id: string }, {}, IpdBillingInput>, res) => {
    try {
      const billingData = req.body;
      const userId = (req as any).user.id;

      const ipdRecord = await prisma.ipdDetails.findUnique({
        where: { id: req.params.id },
        select: { patientId: true }
      });

      if (!ipdRecord) {
        return res.status(404).json({ success: false, error: { message: 'IPD record not found' } });
      }

      const billing = await prisma.ipdBilling.create({
        data: {
          ...billingData,
          patientId: ipdRecord.patientId,
          ipdId: req.params.id,
          generatedBy: userId
        }
      });

      res.status(201).json({ success: true, data: billing, message: 'IPD bill generated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to generate IPD bill' } });
    }
  }
);

// Get IPD billing
router.get('/:id/billing', async (req, res) => {
  try {
    const billing = await prisma.ipdBilling.findMany({
      where: { ipdId: req.params.id },
      orderBy: { id: 'desc' },
      include: {
        generatedByUser: {
          select: { name: true, email: true }
        }
      }
    });

    res.json({ success: true, data: billing });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch IPD billing' } });
  }
});

export default router;