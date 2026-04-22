/**
 * DICOM Integration
 * Digital Imaging and Communications in Medicine — standard for medical imaging.
 *
 * This module integrates with an Orthanc DICOM server (open-source PACS).
 * Orthanc exposes a REST API that we proxy through our backend, adding
 * authentication and linking studies to patient records.
 *
 * Orthanc docs: https://orthanc.uclouvain.be/api/
 */
import axios, { AxiosInstance } from 'axios';

const ORTHANC_URL = process.env.ORTHANC_URL || 'http://localhost:8042';
const ORTHANC_USER = process.env.ORTHANC_USER || 'orthanc';
const ORTHANC_PASS = process.env.ORTHANC_PASS || 'orthanc';

function client(): AxiosInstance {
  return axios.create({
    baseURL: ORTHANC_URL,
    auth: { username: ORTHANC_USER, password: ORTHANC_PASS },
    headers: { 'Content-Type': 'application/json' }
  });
}

// ─── Studies ──────────────────────────────────────────────────────────────────

/** List all studies on the PACS */
export async function listStudies(): Promise<string[]> {
  const { data } = await client().get('/studies');
  return data;
}

/** Get full details of a study by its Orthanc ID */
export async function getStudy(studyId: string) {
  const { data } = await client().get(`/studies/${studyId}`);
  return data;
}

/** Search studies by patient ID or name */
export async function findStudies(query: {
  patientId?: string;
  patientName?: string;
  studyDate?: string;
  modality?: string; // CT, MR, CR, US, etc.
}) {
  const level = 'Study';
  const queryObj: Record<string, string> = {};
  if (query.patientId) queryObj['PatientID'] = query.patientId;
  if (query.patientName) queryObj['PatientName'] = `*${query.patientName}*`;
  if (query.studyDate) queryObj['StudyDate'] = query.studyDate;
  if (query.modality) queryObj['ModalitiesInStudy'] = query.modality;

  const { data } = await client().post('/tools/find', { Level: level, Query: queryObj });
  return data;
}

/** Delete a study from PACS */
export async function deleteStudy(studyId: string) {
  await client().delete(`/studies/${studyId}`);
}

// ─── Series & Instances ───────────────────────────────────────────────────────

/** Get all series in a study */
export async function getSeriesInStudy(studyId: string) {
  const { data } = await client().get(`/studies/${studyId}/series`);
  return data;
}

/** Get all instances (individual DICOM files) in a series */
export async function getInstancesInSeries(seriesId: string) {
  const { data } = await client().get(`/series/${seriesId}/instances`);
  return data;
}

/** Get DICOM tags (metadata) for a specific instance */
export async function getInstanceTags(instanceId: string) {
  const { data } = await client().get(`/instances/${instanceId}/tags`);
  return data;
}

// ─── Viewer ───────────────────────────────────────────────────────────────────

/** Get a WADO-RS URL for viewing a study in a web viewer (e.g. OHIF) */
export function getStudyViewerUrl(studyInstanceUid: string): string {
  const ohifUrl = process.env.OHIF_VIEWER_URL || `${ORTHANC_URL}/ohif`;
  return `${ohifUrl}/viewer?StudyInstanceUIDs=${studyInstanceUid}`;
}

/** Get a direct download URL for a DICOM instance */
export function getInstanceDownloadUrl(instanceId: string): string {
  return `${ORTHANC_URL}/instances/${instanceId}/file`;
}

/** Get a JPEG preview of a DICOM instance */
export function getInstancePreviewUrl(instanceId: string): string {
  return `${ORTHANC_URL}/instances/${instanceId}/preview`;
}

// ─── Upload ───────────────────────────────────────────────────────────────────

/** Upload a DICOM file buffer to Orthanc */
export async function uploadDicomFile(fileBuffer: Buffer): Promise<{ ID: string; Status: string }> {
  const { data } = await axios.post(`${ORTHANC_URL}/instances`, fileBuffer, {
    auth: { username: ORTHANC_USER, password: ORTHANC_PASS },
    headers: { 'Content-Type': 'application/dicom' }
  });
  return data;
}

// ─── Patient-level ────────────────────────────────────────────────────────────

/** Get all studies for a specific patient by their DICOM PatientID */
export async function getPatientStudies(dicomPatientId: string) {
  const { data } = await client().get(`/patients/${dicomPatientId}/studies`);
  return data;
}

/** Get Orthanc system info (useful for health check) */
export async function getSystemInfo() {
  const { data } = await client().get('/system');
  return data;
}
