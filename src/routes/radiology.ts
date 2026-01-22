import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { z } from 'zod';

const radiologyTestSchema = z.object({
  testName: z.string(),
  shortName: z.string().optional(),
  testType: z.string().optional(),
  radiologyCategoryId: z.string(),
  subCategory: z.string().optional(),
  reportDays: z.string().optional(),
  chargeId: z.string(),
});

const radiologyCategorySchema = z.object({
  categoryName: z.string(),
});

const radiologyReportSchema = z.object({
  billNo: z.string(),
  radiologyId: z.string(),
  patientId: z.string(),
  customerType: z.string().optional(),
  patientName: z.string().optional(),
  consultantDoctor: z.string(),
  reportingDate: z.string().datetime().optional(),
  description: z.string().optional(),
  radiologyReport: z.string().optional(),
  applyCharge: z.number(),
});

type RadiologyTestInput = z.infer<typeof radiologyTestSchema>;
type RadiologyCategoryInput = z.infer<typeof radiologyCategorySchema>;
type RadiologyReportInput = z.infer<typeof radiologyReportSchema>;

const router = express.Router();

router.use(authenticateToken);

// Get all radiology tests
router.get('/tests', async (req, res) => {
  try {
    const { categoryId, testType } = req.query;

    const where: any = {};
    if (categoryId) where.radiologyCategoryId = categoryId;
    if (testType) where.testType = testType;

    const tests = await prisma.radiology.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        radiologyCategory: true,
        charge: true,
        reports: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    res.json({ success: true, data: tests });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch radiology tests' } });
  }
});

// Get radiology test by ID
router.get('/tests/:id', async (req, res) => {
  try {
    const test = await prisma.radiology.findUnique({
      where: { id: req.params.id },
      include: {
        radiologyCategory: true,
        charge: true,
        reports: {
          orderBy: { createdAt: 'desc' },
          include: {
            patient: {
              select: { patientName: true, mobileNo: true }
            },
            doctor: {
              select: { user: { select: { name: true } } }
            }
          }
        }
      }
    });

    if (!test) {
      return res.status(404).json({ success: false, error: { message: 'Radiology test not found' } });
    }

    res.json({ success: true, data: test });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch radiology test' } });
  }
});

// Create radiology test
router.post('/tests',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'RADIOLOGIST'),
  validate(radiologyTestSchema),
  async (req: express.Request<{}, {}, RadiologyTestInput>, res) => {
    try {
      const testData = req.body;

      const test = await prisma.radiology.create({
        data: testData,
        include: {
          radiologyCategory: true,
          charge: true
        }
      });

      res.status(201).json({ success: true, data: test, message: 'Radiology test created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create radiology test' } });
    }
  }
);

// Update radiology test
router.put('/tests/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'RADIOLOGIST'),
  async (req, res) => {
    try {
      const testData = req.body;

      const test = await prisma.radiology.update({
        where: { id: req.params.id },
        data: testData,
        include: {
          radiologyCategory: true,
          charge: true
        }
      });

      res.json({ success: true, data: test, message: 'Radiology test updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update radiology test' } });
    }
  }
);

// Get radiology categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.radiologyCategory.findMany({
      orderBy: { categoryName: 'asc' },
      include: {
        _count: {
          select: { radiologies: true }
        }
      }
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch radiology categories' } });
  }
});

// Create radiology category
router.post('/categories',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'RADIOLOGIST'),
  validate(radiologyCategorySchema),
  async (req: express.Request<{}, {}, RadiologyCategoryInput>, res) => {
    try {
      const categoryData = req.body;

      const category = await prisma.radiologyCategory.create({
        data: categoryData
      });

      res.status(201).json({ success: true, data: category, message: 'Radiology category created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create radiology category' } });
    }
  }
);

// Get radiology reports
router.get('/reports', async (req, res) => {
  try {
    const { patientId, date, page = '1', limit = '10' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (date) {
      const startDate = new Date(date as string);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      where.reportingDate = { gte: startDate, lt: endDate };
    }

    const [reports, total] = await Promise.all([
      prisma.radiologyReport.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          radiology: {
            select: { testName: true, shortName: true }
          },
          patient: {
            select: { patientName: true, mobileNo: true, email: true }
          },
          doctor: {
            select: { user: { select: { name: true } }, department: true }
          },
          generatedByUser: {
            select: { name: true }
          }
        }
      }),
      prisma.radiologyReport.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch radiology reports' } });
  }
});

// Create radiology report
router.post('/reports',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'RADIOLOGIST'),
  validate(radiologyReportSchema),
  async (req: express.Request<{}, {}, RadiologyReportInput>, res) => {
    try {
      const reportData = req.body;
      const userId = (req as any).user.id;

      const report = await prisma.radiologyReport.create({
        data: {
          ...reportData,
          reportingDate: reportData.reportingDate ? new Date(reportData.reportingDate) : null,
          generatedBy: userId
        },
        include: {
          radiology: {
            select: { testName: true, shortName: true }
          },
          patient: {
            select: { patientName: true, mobileNo: true }
          },
          doctor: {
            select: { user: { select: { name: true } } }
          }
        }
      });

      res.status(201).json({ success: true, data: report, message: 'Radiology report created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create radiology report' } });
    }
  }
);

export default router;