import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import staffRoutes from './staff.routes';
import patientRoutes from './patient.routes';
import appointmentRoutes from './appointment.routes';
import opdRoutes from './opd.routes';
import ipdRoutes from './ipd.routes';
import pharmacyRoutes from './pharmacy.routes';
import pathologyRoutes from './pathology.routes';
import radiologyRoutes from './radiology.routes';
import billingRoutes from './billing.routes';
import bloodBankRoutes from './blood-bank.routes';
import ambulanceRoutes from './ambulance.routes';
import recordsRoutes from './records.routes';
import frontOfficeRoutes from './front-office.routes';
import inventoryRoutes from './inventory.routes';
import chargesRoutes from './charges.routes';
import bedsRoutes from './beds.routes';
import financeRoutes from './finance.routes';
import dashboardRoutes from './dashboard.routes';

const router = Router();

// Base API info
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Hospital Management System API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      auth: '/auth',
      users: '/users',
      staff: '/staff',
      patients: '/patients',
      appointments: '/appointments',
      opd: '/opd',
      ipd: '/ipd',
      pharmacy: '/pharmacy',
      pathology: '/pathology',
      radiology: '/radiology',
      billing: '/billing',
      bloodBank: '/blood-bank',
      ambulance: '/ambulance',
      records: '/records',
      frontOffice: '/front-office',
      inventory: '/inventory',
      charges: '/charges',
      beds: '/beds',
      finance: '/finance',
      dashboard: '/dashboard'
    }
  });
});

// Health check first
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'HMS API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/staff', staffRoutes);
router.use('/patients', patientRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/opd', opdRoutes);
router.use('/ipd', ipdRoutes);
router.use('/pharmacy', pharmacyRoutes);
router.use('/pathology', pathologyRoutes);
router.use('/radiology', radiologyRoutes);
router.use('/billing', billingRoutes);
router.use('/blood-bank', bloodBankRoutes);
router.use('/ambulance', ambulanceRoutes);
router.use('/records', recordsRoutes);
router.use('/front-office', frontOfficeRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/charges', chargesRoutes);
router.use('/beds', bedsRoutes);
router.use('/finance', financeRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;