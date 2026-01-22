import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { z } from 'zod';

const bedSchema = z.object({
  name: z.string(),
  bedTypeId: z.string(),
  bedGroupId: z.string(),
  isActive: z.boolean().default(true),
});

const bedTypeSchema = z.object({
  name: z.string(),
});

const bedGroupSchema = z.object({
  name: z.string(),
  description: z.string(),
  floor: z.string(),
  isActive: z.boolean().default(true),
});

const departmentSchema = z.object({
  departmentName: z.string(),
  isActive: z.boolean().default(true),
});

const designationSchema = z.object({
  designation: z.string(),
  isActive: z.boolean().default(true),
});

type BedInput = z.infer<typeof bedSchema>;
type BedTypeInput = z.infer<typeof bedTypeSchema>;
type BedGroupInput = z.infer<typeof bedGroupSchema>;
type DepartmentInput = z.infer<typeof departmentSchema>;
type DesignationInput = z.infer<typeof designationSchema>;

const router = express.Router();

router.use(authenticateToken);

// BED MANAGEMENT

// Get all beds
router.get('/beds', async (req, res) => {
  try {
    const { bedGroupId, isActive } = req.query;

    const where: any = {};
    if (bedGroupId) where.bedGroupId = bedGroupId;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const beds = await prisma.bed.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        bedType: true,
        bedGroup: true
      }
    });

    res.json({ success: true, data: beds });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch beds' } });
  }
});

// Create bed
router.post('/beds',
  authorizeRoles('ADMIN', 'SUPER_ADMIN'),
  validate(bedSchema),
  async (req: express.Request<{}, {}, BedInput>, res) => {
    try {
      const bedData = req.body;

      const bed = await prisma.bed.create({
        data: bedData,
        include: {
          bedType: true,
          bedGroup: true
        }
      });

      res.status(201).json({ success: true, data: bed, message: 'Bed created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create bed' } });
    }
  }
);

// Get bed types
router.get('/beds/types', async (req, res) => {
  try {
    const bedTypes = await prisma.bedType.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { beds: true }
        }
      }
    });

    res.json({ success: true, data: bedTypes });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch bed types' } });
  }
});

// Create bed type
router.post('/beds/types',
  authorizeRoles('ADMIN', 'SUPER_ADMIN'),
  validate(bedTypeSchema),
  async (req: express.Request<{}, {}, BedTypeInput>, res) => {
    try {
      const bedTypeData = req.body;

      const bedType = await prisma.bedType.create({
        data: bedTypeData
      });

      res.status(201).json({ success: true, data: bedType, message: 'Bed type created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create bed type' } });
    }
  }
);

// Get bed groups
router.get('/beds/groups', async (req, res) => {
  try {
    const bedGroups = await prisma.bedGroup.findMany({
      orderBy: { name: 'asc' },
      include: {
        beds: {
          include: {
            bedType: true
          }
        },
        _count: {
          select: { beds: true, ipdDetails: true }
        }
      }
    });

    res.json({ success: true, data: bedGroups });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch bed groups' } });
  }
});

// Create bed group
router.post('/beds/groups',
  authorizeRoles('ADMIN', 'SUPER_ADMIN'),
  validate(bedGroupSchema),
  async (req: express.Request<{}, {}, BedGroupInput>, res) => {
    try {
      const bedGroupData = req.body;

      const bedGroup = await prisma.bedGroup.create({
        data: bedGroupData
      });

      res.status(201).json({ success: true, data: bedGroup, message: 'Bed group created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create bed group' } });
    }
  }
);

// Get bed availability
router.get('/beds/availability', async (req, res) => {
  try {
    const [totalBeds, occupiedBeds, availableBeds] = await Promise.all([
      prisma.bed.count({ where: { isActive: true } }),
      prisma.ipdDetails.count({ where: { discharged: 'no' } }),
      prisma.bed.count({
        where: {
          isActive: true,
          bedGroup: {
            ipdDetails: {
              none: {
                discharged: 'no'
              }
            }
          }
        }
      })
    ]);

    const occupancyRate = totalBeds > 0 ? (occupiedBeds / totalBeds) * 100 : 0;

    res.json({
      success: true,
      data: {
        totalBeds,
        occupiedBeds,
        availableBeds,
        occupancyRate: Math.round(occupancyRate * 100) / 100
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch bed availability' } });
  }
});

// DEPARTMENTS

// Get departments
router.get('/departments', async (req, res) => {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { departmentName: 'asc' }
    });

    res.json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch departments' } });
  }
});

// Create department
router.post('/departments',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'HR_MANAGER'),
  validate(departmentSchema),
  async (req: express.Request<{}, {}, DepartmentInput>, res) => {
    try {
      const departmentData = req.body;

      const department = await prisma.department.create({
        data: departmentData
      });

      res.status(201).json({ success: true, data: department, message: 'Department created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create department' } });
    }
  }
);

// DESIGNATIONS

// Get designations
router.get('/designations', async (req, res) => {
  try {
    const designations = await prisma.designation.findMany({
      orderBy: { designation: 'asc' }
    });

    res.json({ success: true, data: designations });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch designations' } });
  }
});

// Create designation
router.post('/designations',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'HR_MANAGER'),
  validate(designationSchema),
  async (req: express.Request<{}, {}, DesignationInput>, res) => {
    try {
      const designationData = req.body;

      const designation = await prisma.designation.create({
        data: designationData
      });

      res.status(201).json({ success: true, data: designation, message: 'Designation created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create designation' } });
    }
  }
);

export default router;