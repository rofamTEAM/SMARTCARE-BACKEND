import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import * as dicom from '../controllers/dicom.controller';

const router = Router();
router.use(authenticate);

// System
router.get('/health', dicom.healthCheck);

// Studies
router.get('/studies', dicom.getAllStudies);
router.post('/search', dicom.searchStudies);
router.get('/studies/:studyId', dicom.getStudyById);
router.get('/studies/:studyId/viewer', dicom.getViewerUrl);
router.get('/studies/:studyId/series', dicom.getStudySeries);
router.delete('/studies/:studyId', requireRole(['ADMIN']), dicom.removeStudy);

// Series & Instances
router.get('/series/:seriesId/instances', dicom.getSeriesInstances);
router.get('/instances/:instanceId/tags', dicom.getInstanceMetadata);
router.get('/instances/:instanceId/preview', dicom.previewInstance);
router.get('/instances/:instanceId/download', dicom.downloadInstance);

// Patient studies
router.get('/patient/:patientId/studies', dicom.getPatientDicomStudies);

// Upload (raw DICOM binary)
router.post('/upload', dicom.uploadStudy);

// Link report to study
router.post('/link-report', dicom.linkReportToStudy);

export default router;
