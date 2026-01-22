import express from 'express';
import prisma from '../utils/prisma';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { z } from 'zod';

const pharmacyCreateSchema = z.object({
  medicineName: z.string(),
  medicineCategoryId: z.string(),
  medicineImage: z.string().optional(),
  medicineCompany: z.string().optional(),
  medicineComposition: z.string().optional(),
  medicineGroup: z.string().optional(),
  unit: z.string().optional(),
  minLevel: z.string().optional(),
  reorderLevel: z.string().optional(),
  vat: z.string().optional(),
  unitPacking: z.string().optional(),
  supplier: z.string().optional(),
  vatAc: z.string().optional(),
  note: z.string().optional(),
});

const medicineCategorySchema = z.object({
  medicineCategory: z.string(),
});

const medicineBatchSchema = z.object({
  supplierBillBasicId: z.string(),
  medicineCategoryId: z.string(),
  pharmacyId: z.string(),
  inwardDate: z.string().datetime(),
  expiryDate: z.string().optional(),
  expiryDateFormat: z.string().datetime().optional(),
  batchNo: z.string(),
  packingQty: z.string().optional(),
  purchaseRatePacking: z.string().optional(),
  quantity: z.string(),
  mrp: z.string().optional(),
  purchasePrice: z.string(),
  saleRate: z.string().optional(),
  batchAmount: z.number(),
  amount: z.string().optional(),
  availableQuantity: z.string().optional(),
});

const pharmacyBillSchema = z.object({
  billNo: z.string(),
  date: z.string().datetime(),
  patientId: z.string(),
  customerName: z.string().optional(),
  customerType: z.string().optional(),
  doctorName: z.string().optional(),
  file: z.string().optional(),
  opdIpdNo: z.string().optional(),
  total: z.number(),
  discount: z.number().default(0),
  tax: z.number().default(0),
  netAmount: z.number(),
  note: z.string().optional(),
  details: z.array(z.object({
    medicineCategoryId: z.string(),
    medicineName: z.string(),
    expireDate: z.string(),
    batchNo: z.string(),
    quantity: z.string(),
    salePrice: z.number(),
    amount: z.number(),
  })),
});

const supplierSchema = z.object({
  supplierCategory: z.string(),
  contact: z.string().optional(),
  supplierPerson: z.string().optional(),
  supplierPersonContact: z.string().optional(),
  address: z.string().optional(),
});

const supplierBillSchema = z.object({
  purchaseNo: z.string(),
  date: z.string().datetime(),
  supplierId: z.string(),
  supplierName: z.string(),
  file: z.string().optional(),
  total: z.number(),
  tax: z.number().default(0),
  discount: z.number().default(0),
  netAmount: z.number(),
  note: z.string().optional(),
});

type PharmacyCreateInput = z.infer<typeof pharmacyCreateSchema>;
type MedicineCategoryInput = z.infer<typeof medicineCategorySchema>;
type MedicineBatchInput = z.infer<typeof medicineBatchSchema>;
type PharmacyBillInput = z.infer<typeof pharmacyBillSchema>;
type SupplierInput = z.infer<typeof supplierSchema>;
type SupplierBillInput = z.infer<typeof supplierBillSchema>;

const router = express.Router();

router.use(authenticateToken);

// Get all medicines
router.get('/', async (req, res) => {
  try {
    const { page = '1', limit = '10', search, categoryId, isActive } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (search) where.medicineName = { contains: search as string, mode: 'insensitive' };
    if (categoryId) where.medicineCategoryId = categoryId;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const [medicines, total] = await Promise.all([
      prisma.pharmacy.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
        include: {
          medicineCategory: true,
          batchDetails: {
            take: 5,
            orderBy: { createdAt: 'desc' }
          }
        }
      }),
      prisma.pharmacy.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        medicines,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch medicines' } });
  }
});

// Get medicine by ID
router.get('/:id', async (req, res) => {
  try {
    const medicine = await prisma.pharmacy.findUnique({
      where: { id: req.params.id },
      include: {
        medicineCategory: true,
        batchDetails: {
          orderBy: { createdAt: 'desc' },
          include: {
            supplierBill: {
              include: {
                supplier: true
              }
            }
          }
        }
      }
    });

    if (!medicine) {
      return res.status(404).json({ success: false, error: { message: 'Medicine not found' } });
    }

    res.json({ success: true, data: medicine });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch medicine' } });
  }
});

// Add new medicine
router.post('/',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  validate(pharmacyCreateSchema),
  async (req: express.Request<{}, {}, PharmacyCreateInput>, res) => {
    try {
      const medicineData = req.body;

      const medicine = await prisma.pharmacy.create({
        data: medicineData,
        include: {
          medicineCategory: true
        }
      });

      res.status(201).json({ success: true, data: medicine, message: 'Medicine added successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to add medicine' } });
    }
  }
);

// Update medicine
router.put('/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  async (req, res) => {
    try {
      const medicineData = req.body;

      const medicine = await prisma.pharmacy.update({
        where: { id: req.params.id },
        data: medicineData,
        include: {
          medicineCategory: true
        }
      });

      res.json({ success: true, data: medicine, message: 'Medicine updated successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to update medicine' } });
    }
  }
);

// Delete medicine
router.delete('/:id',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  async (req, res) => {
    try {
      await prisma.pharmacy.delete({
        where: { id: req.params.id }
      });

      res.json({ success: true, message: 'Medicine deleted successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to delete medicine' } });
    }
  }
);

// Get medicine categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await prisma.medicineCategory.findMany({
      orderBy: { medicineCategory: 'asc' },
      include: {
        _count: {
          select: { medicines: true }
        }
      }
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch categories' } });
  }
});

// Create medicine category
router.post('/categories',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  validate(medicineCategorySchema),
  async (req: express.Request<{}, {}, MedicineCategoryInput>, res) => {
    try {
      const categoryData = req.body;

      const category = await prisma.medicineCategory.create({
        data: categoryData
      });

      res.status(201).json({ success: true, data: category, message: 'Category created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create category' } });
    }
  }
);

// Get medicine batches
router.get('/batch', async (req, res) => {
  try {
    const { pharmacyId, expiryDateBefore } = req.query;

    const where: any = {};
    if (pharmacyId) where.pharmacyId = pharmacyId;
    if (expiryDateBefore) {
      where.expiryDateFormat = {
        lte: new Date(expiryDateBefore as string)
      };
    }

    const batches = await prisma.medicineBatchDetails.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        pharmacy: {
          select: { medicineName: true }
        },
        medicineCategory: {
          select: { medicineCategory: true }
        },
        supplierBill: {
          include: {
            supplier: true
          }
        }
      }
    });

    res.json({ success: true, data: batches });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch batches' } });
  }
});

// Add medicine batch
router.post('/batch',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  validate(medicineBatchSchema),
  async (req: express.Request<{}, {}, MedicineBatchInput>, res) => {
    try {
      const batchData = req.body;

      const batch = await prisma.medicineBatchDetails.create({
        data: {
          ...batchData,
          inwardDate: new Date(batchData.inwardDate),
          expiryDateFormat: batchData.expiryDateFormat ? new Date(batchData.expiryDateFormat) : null,
        },
        include: {
          pharmacy: {
            select: { medicineName: true }
          },
          medicineCategory: {
            select: { medicineCategory: true }
          }
        }
      });

      res.status(201).json({ success: true, data: batch, message: 'Batch added successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to add batch' } });
    }
  }
);

// Create pharmacy bill
router.post('/bills',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  validate(pharmacyBillSchema),
  async (req: express.Request<{}, {}, PharmacyBillInput>, res) => {
    try {
      const billData = req.body;
      const userId = (req as any).user.id;

      const bill = await prisma.pharmacyBillBasic.create({
        data: {
          billNo: billData.billNo,
          date: new Date(billData.date),
          patientId: billData.patientId,
          customerName: billData.customerName,
          customerType: billData.customerType,
          doctorName: billData.doctorName,
          file: billData.file,
          opdIpdNo: billData.opdIpdNo,
          total: billData.total,
          discount: billData.discount,
          tax: billData.tax,
          netAmount: billData.netAmount,
          note: billData.note,
          generatedBy: userId,
          details: {
            create: billData.details
          }
        },
        include: {
          details: true,
          patient: {
            select: { patientName: true, mobileNo: true }
          }
        }
      });

      res.status(201).json({ success: true, data: bill, message: 'Pharmacy bill created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create pharmacy bill' } });
    }
  }
);

// Get pharmacy bills
router.get('/bills', async (req, res) => {
  try {
    const { page = '1', limit = '10', patientId, startDate, endDate } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const [bills, total] = await Promise.all([
      prisma.pharmacyBillBasic.findMany({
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
          },
          details: true
        }
      }),
      prisma.pharmacyBillBasic.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        bills,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch pharmacy bills' } });
  }
});

// Get suppliers
router.get('/suppliers', async (req, res) => {
  try {
    const suppliers = await prisma.supplierCategory.findMany({
      orderBy: { supplierCategory: 'asc' },
      include: {
        _count: {
          select: { supplierBills: true }
        }
      }
    });

    res.json({ success: true, data: suppliers });
  } catch (error) {
    res.status(500).json({ success: false, error: { message: 'Failed to fetch suppliers' } });
  }
});

// Create supplier
router.post('/suppliers',
  authorizeRoles('ADMIN', 'SUPER_ADMIN', 'PHARMACIST'),
  validate(supplierSchema),
  async (req: express.Request<{}, {}, SupplierInput>, res) => {
    try {
      const supplierData = req.body;

      const supplier = await prisma.supplierCategory.create({
        data: supplierData
      });

      res.status(201).json({ success: true, data: supplier, message: 'Supplier created successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: { message: 'Failed to create supplier' } });
    }
  }
);

export default router;