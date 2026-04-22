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
import bloodbankRoutes from './blood-bank.routes';
import ambulanceRoutes from './ambulance.routes';
import recordsRoutes from './records.routes';
import frontofficeRoutes from './frontoffice.routes';
import inventoryRoutes from './inventory.routes';
import chargesRoutes from './charges.routes';
import bedsRoutes from './beds.routes';
import financeRoutes from './finance.routes';
import dashboardRoutes from './dashboard.routes';
import departmentRoutes from './department.routes';
import birthReportRoutes from './birth-report.routes';
import deathReportRoutes from './death-report.routes';
import complaintRoutes from './complaint.routes';
import eventsRoutes from './events.routes';
import enquiryRoutes from './enquiry.routes';
import visitorsRoutes from './visitors.routes';
import vehiclesRoutes from './vehicles.routes';
import gynaRoutes from './gyna.routes';
import pediaRoutes from './pedia.routes';
import physiotherapyRoutes from './physiotherapy.routes';
import notificationsRoutes from './notifications.routes';
import settingsRoutes from './settings.routes';
import setupRoutes from './setup.routes';
import tpaRoutes from './tpa.routes';
import messagingRoutes from './messaging.routes';
import downloadCenterRoutes from './download-center.routes';
import frontCmsRoutes from './front-cms.routes';
import reportsRoutes from './reports.routes';
import calendarRoutes from './calendar.routes';
import modulesRoutes from './modules.routes';
import uploadRoutes from './upload.routes';
import mpesaRoutes from './mpesa.routes';
import smsRoutes from './sms.routes';
import etimsRoutes from './etims.routes';
import shaRoutes from './sha.routes';
import hl7Routes from './hl7.routes';
import dicomRoutes from './dicom.routes';
import biometricRoutes from './biometric.routes';
import sladeRoutes from './slade.routes';
import voiceAgentRoutes from './voiceAgent.routes';
import patientFlowRoutes from './patientFlow.routes';
import rbacRoutes from './rbac.routes';
import superAdminRoutes from './superadmin.routes';
import otRoutes from './ot.routes';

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
      dashboard: '/dashboard',
      departments: '/departments',
      birthReports: '/birth-reports',
      deathReports: '/death-reports',
      complaints: '/complaints',
      events: '/events',
      enquiries: '/enquiries',
      visitors: '/visitors',
      operationTheatre: '/operation-theatre',
      vehicles: '/vehicles',
      gynecology: '/gynecology',
      pediatrics: '/pediatrics',
      physiotherapy: '/physiotherapy',
      notifications: '/notifications',
      settings: '/settings',
      setup: '/setup',
      ot: '/ot',
      tpa: '/tpa',
      messaging: '/messaging',
      downloadCenter: '/download-center',
      frontCms: '/front-cms',
      reports: '/reports',
      calendar: '/calendar',
      modules: '/modules',
      upload: '/upload',
      voiceAgent: '/voice-agent',
      patientFlow: '/patient-flow',
      rbac: '/rbac'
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
router.use('/ambulance', ambulanceRoutes);
router.use('/records', recordsRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/charges', chargesRoutes);
router.use('/beds', bedsRoutes);
router.use('/finance', financeRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/departments', departmentRoutes);
router.use('/birth-reports', birthReportRoutes);
router.use('/death-reports', deathReportRoutes);
router.use('/complaints', complaintRoutes);
router.use('/events', eventsRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/visitors', visitorsRoutes);
router.use('/vehicles', vehiclesRoutes);
router.use('/gynecology', gynaRoutes);
router.use('/pediatrics', pediaRoutes);
router.use('/physiotherapy', physiotherapyRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/settings', settingsRoutes);
router.use('/setup', setupRoutes);
router.use('/frontoffice', frontofficeRoutes);
router.use('/operation-theatre', otRoutes);  // operation theatre - use hyphenated path
router.use('/blood-bank', bloodbankRoutes);  // blood bank - use hyphenated path
router.use('/tpa', tpaRoutes);
router.use('/messaging', messagingRoutes);
router.use('/download-center', downloadCenterRoutes);
router.use('/front-cms', frontCmsRoutes);
router.use('/reports', reportsRoutes);
router.use('/calendar', calendarRoutes);
router.use('/modules', modulesRoutes);
router.use('/upload', uploadRoutes);
router.use('/mpesa', mpesaRoutes);
router.use('/sms', smsRoutes);
router.use('/etims', etimsRoutes);
router.use('/sha', shaRoutes);
router.use('/hl7', hl7Routes);
router.use('/dicom', dicomRoutes);
router.use('/biometric', biometricRoutes);
router.use('/slade', sladeRoutes);
router.use('/voice-agent', voiceAgentRoutes);
router.use('/patient-flow', patientFlowRoutes);
router.use('/rbac', rbacRoutes);
router.use('/superadmin', superAdminRoutes);

export default router;