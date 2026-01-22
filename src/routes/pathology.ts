import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { z } from 'zod';

const pathologyTestSchema = z.object({
  testName: z.string(),
  shortName: z.string().optional(),
  testType: z.string().optional(),
  pathologyCategoryId: z.string(),
  unit: z.string().optional(),
  subCategory: z.string().optional(),
  reportDays: z.string().optional(),
  method: z.string().optional(),
  chargeId: z.string(),
});

const pathologyCategorySchema = z.object({
  categoryName: z.string(),
});

const pathologyReportSchema = z.object({
  billNo: z.string(),
  pathologyId: z.string(),
  patientId: z.string(),
  customerType: z.string().optional(),
  patientName: z.string().optional(),
  consultantDoctor: z.string(),
  reportingDate: z.string().datetime().optional(),
  description: z.string().optional(),
  pathologyReport: z.string().optional(),
  applyCharge: z.number(),
});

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

type PathologyTestInput = z.infer<typeof pathologyTestSchema>;
type PathologyCategoryInput = z.infer<typeof pathologyCategorySchema>;
type PathologyReportInput = z.infer<typeof pathologyReportSchema>;
type RadiologyTestInput = z.infer<typeof radiologyTestSchema>;
type RadiologyCategoryInput = z.infer<typeof radiologyCategorySchema>;
type RadiologyReportInput = z.infer<typeof radiologyReportSchema>;

const router = express.Router();

router.use(authenticateToken);

// PATHOLOGY ROUTES

// Get all pathology tests
router.get('/tests', async (req, res) => {
  try {
    const { categoryId, testType } = req.query;

    const where: any = {};
    if (categoryId) where.pathologyCategoryId = categoryId;
    if (testType) where.testType = testType;

    const tests = await prisma.pathology.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        pathologyCategory: true,
        charge: true,
        reports: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    res.json({ success: true, data: tests });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch pathology tests' } });
  }
});

// Get pathology test by ID
router.get('/tests/:id', async (req, res) => {
  try {
    const test = await prisma.pathology.findUnique({
      where: { id: req.params.id },
      include: {
        pathologyCategory: true,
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
      return res.status(404).json({ success: false, error: { message: 'Pathology test not found' } });
    }

    res.json({ success: true, data: test });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch pathology test' } });
  }
});

// Create pathology test
router.post('/tests',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PATHOLOGIST'),
  validate(pathologyTestSchema),
  async (req: express.Request<{}, {}, PathologyTestInput>, res) => {
    try {
      const testData = req.body;

      const test = await prisma.pathology.create({
        data: testData,
        include: {
          pathologyCategory: true,
          charge: true
        }
      });

      res.status(201).json({ success: true, data: test, message: 'Pathology test created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create pathology test' } });
    }
  }
);

// Update pathology test
router.put('/tests/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PATHOLOGIST'),
  async (req, res) => {
    try {
      const testData = req.body;

      const test = await prisma.pathology.update({
        where: { id: req.params.id },
        data: testData,
        include: {
          pathologyCategory: true,
          charge: true
        }
      });

      res.json({ success: true, data: test, message: 'Pathology test updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update pathology test' } });
    }
  }
);

// Delete pathology test
router.delete('/tests/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PATHOLOGIST'),
  async (req, res) => {
    try {
      await prisma.pathology.delete({
        where: { id: req.params.id }
      });

      res.json({ success: true, message: 'Pathology test deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to delete pathology test' } });
    }
  }
);

// Get pathology categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.pathologyCategory.findMany({
      orderBy: { categoryName: 'asc' },
      include: {
        _count: {
          select: { pathologies: true }
        }
      }
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch pathology categories' } });
  }
});

// Create pathology category
router.post('/categories',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PATHOLOGIST'),
  validate(pathologyCategorySchema),
  async (req: express.Request<{}, {}, PathologyCategoryInput>, res) => {
    try {
      const categoryData = req.body;

      const category = await prisma.pathologyCategory.create({
        data: categoryData
      });

      res.status(201).json({ success: true, data: category, message: 'Pathology category created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create pathology category' } });
    }
  }
);

// Get pathology reports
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
      prisma.pathologyReport.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          pathology: {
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
      prisma.pathologyReport.count({ where })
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
    res.status(500).json({ success: false, error: { message: 'Failed to fetch pathology reports' } });
  }
});

// Get pathology report by ID
router.get('/reports/:id', async (req, res) => {
  try {
    const report = await prisma.pathologyReport.findUnique({
      where: { id: req.params.id },
      include: {
        pathology: true,
        patient: true,
        doctor: {
          include: { user: { select: { name: true, email: true } } }
        },
        generatedByUser: {
          select: { name: true, email: true }
        }
      }
    });

    if (!report) {
      return res.status(404).json({ success: false, error: { message: 'Pathology report not found' } });
    }

    res.json({ success: true, data: report });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch pathology report' } });
  }
});

// Create pathology report
router.post('/reports',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PATHOLOGIST', 'LAB_TECHNICIAN'),
  validate(pathologyReportSchema),
  async (req: express.Request<{}, {}, PathologyReportInput>, res) => {
    try {
      const reportData = req.body;
      const userId = (req as any).user.id;

      const report = await prisma.pathologyReport.create({
        data: {
          ...reportData,
          reportingDate: reportData.reportingDate ? new Date(reportData.reportingDate) : null,
          generatedBy: userId
        },
        include: {
          pathology: {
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

      res.status(201).json({ success: true, data: report, message: 'Pathology report created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create pathology report' } });
    }
  }
);

// Update pathology report
router.put('/reports/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PATHOLOGIST', 'LAB_TECHNICIAN'),
  async (req, res) => {
    try {
      const reportData = req.body;

      const report = await prisma.pathologyReport.update({
        where: { id: req.params.id },
        data: {
          ...reportData,
          reportingDate: reportData.reportingDate ? new Date(reportData.reportingDate) : undefined,
        },
        include: {
          pathology: {
            select: { testName: true, shortName: true }
          },
          patient: {
            select: { patientName: true, mobileNo: true }
          }
        }
      });

      res.json({ success: true, data: report, message: 'Pathology report updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update pathology report' } });
    }
  }
);

export default router;