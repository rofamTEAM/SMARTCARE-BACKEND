import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import {
  listStudies, getStudy, findStudies, deleteStudy,
  getSeriesInStudy, getInstancesInSeries, getInstanceTags,
  getStudyViewerUrl, getInstanceDownloadUrl, getInstancePreviewUrl,
  uploadDicomFile, getPatientStudies, getSystemInfo
} from '../integrations/dicom';

const prisma = new PrismaClient();

/** GET /api/v1/dicom/health — check PACS server connectivity */
export const healthCheck = async (req: Request, res: Response) => {
  try {
    const info = await getSystemInfo();
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(503).json({ success: false, message: 'PACS server unreachable', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/studies — list all studies */
export const getAllStudies = async (req: Request, res: Response) => {
  try {
    const studies = await listStudies();
    res.json({ success: true, data: studies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch studies', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/studies/:studyId — get a specific study */
export const getStudyById = async (req: Request, res: Response) => {
  try {
    const study = await getStudy(req.params.studyId);
    res.json({ success: true, data: study });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch study', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/studies/:studyId/viewer — get viewer URL */
export const getViewerUrl = async (req: Request, res: Response) => {
  try {
    const study = await getStudy(req.params.studyId);
    const uid = study?.MainDicomTags?.StudyInstanceUID;
    if (!uid) { res.status(404).json({ success: false, message: 'Study UID not found' }); return; }
    const url = getStudyViewerUrl(uid);
    res.json({ success: true, data: { viewerUrl: url, studyInstanceUID: uid } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get viewer URL', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/studies/:studyId/series — get series in a study */
export const getStudySeries = async (req: Request, res: Response) => {
  try {
    const series = await getSeriesInStudy(req.params.studyId);
    res.json({ success: true, data: series });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch series', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/series/:seriesId/instances — get instances in a series */
export const getSeriesInstances = async (req: Request, res: Response) => {
  try {
    const instances = await getInstancesInSeries(req.params.seriesId);
    res.json({ success: true, data: instances });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch instances', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/instances/:instanceId/tags — get DICOM tags */
export const getInstanceMetadata = async (req: Request, res: Response) => {
  try {
    const tags = await getInstanceTags(req.params.instanceId);
    res.json({ success: true, data: tags });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch instance tags', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/dicom/instances/:instanceId/preview — redirect to JPEG preview */
export const previewInstance = (req: Request, res: Response) => {
  const url = getInstancePreviewUrl(req.params.instanceId);
  res.redirect(url);
};

/** GET /api/v1/dicom/instances/:instanceId/download — redirect to DICOM file download */
export const downloadInstance = (req: Request, res: Response) => {
  const url = getInstanceDownloadUrl(req.params.instanceId);
  res.redirect(url);
};

/** GET /api/v1/dicom/patient/:patientId/studies — get studies linked to a patient */
export const getPatientDicomStudies = async (req: Request, res: Response) => {
  try {
    // patientId here is the DICOM PatientID (usually same as HMS patient ID)
    const studies = await getPatientStudies(req.params.patientId);
    res.json({ success: true, data: studies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch patient studies', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/dicom/search — search studies by criteria */
export const searchStudies = async (req: Request, res: Response) => {
  try {
    const { patientId, patientName, studyDate, modality } = req.body;
    const results = await findStudies({ patientId, patientName, studyDate, modality });
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to search studies', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/dicom/upload — upload a DICOM file */
export const uploadStudy = async (req: Request, res: Response) => {
  try {
    if (!req.body || !Buffer.isBuffer(req.body)) {
      res.status(400).json({ success: false, message: 'Request body must be a DICOM file (application/dicom)' });
      return;
    }
    const result = await uploadDicomFile(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to upload DICOM file', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** DELETE /api/v1/dicom/studies/:studyId — delete a study */
export const removeStudy = async (req: Request, res: Response) => {
  try {
    await deleteStudy(req.params.studyId);
    res.json({ success: true, message: 'Study deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete study', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** Link a radiology report to a DICOM study ID */
export const linkReportToStudy = async (req: Request, res: Response) => {
  try {
    const { reportId, dicomStudyId } = req.body;
    const report = await (prisma as any).radiology_report.update({
      where: { id: parseInt(reportId) },
      data: { radiology_report: dicomStudyId }
    });
    res.json({ success: true, message: 'Report linked to DICOM study', data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to link report', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
