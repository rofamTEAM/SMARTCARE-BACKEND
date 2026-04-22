/**
 * Slade 360 Insurance Integration
 * Slade 360 is a leading health insurance management platform in East Africa.
 * Used for real-time eligibility checks, pre-authorization, and claims submission.
 *
 * API docs: https://developer.slade360.co.ke
 */
import axios from 'axios';

const SLADE_BASE_URL = process.env.SLADE_ENV === 'production'
  ? 'https://api.slade360.co.ke/v1'
  : 'https://sandbox.slade360.co.ke/v1';

const SLADE_CLIENT_ID = process.env.SLADE_CLIENT_ID!;
const SLADE_CLIENT_SECRET = process.env.SLADE_CLIENT_SECRET!;
const SLADE_PROVIDER_CODE = process.env.SLADE_PROVIDER_CODE!;

let _token: string | null = null;
let _tokenExpiry = 0;

async function getAccessToken(): Promise<string> {
  if (_token && Date.now() < _tokenExpiry) return _token;

  const { data } = await axios.post(`${SLADE_BASE_URL}/oauth/token`, {
    grant_type: 'client_credentials',
    client_id: SLADE_CLIENT_ID,
    client_secret: SLADE_CLIENT_SECRET
  });

  _token = data.access_token;
  _tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;
  return _token!;
}

function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    'X-Provider-Code': SLADE_PROVIDER_CODE,
    'Content-Type': 'application/json'
  };
}

// ─── Eligibility ──────────────────────────────────────────────────────────────

export interface EligibilityRequest {
  memberNumber: string;
  schemeCode?: string;
  serviceDate?: string;  // YYYY-MM-DD
}

/** Check if a member is eligible for cover on a given date */
export async function checkEligibility(req: EligibilityRequest) {
  const token = await getAccessToken();
  const { data } = await axios.post(`${SLADE_BASE_URL}/eligibility/check`, {
    member_number: req.memberNumber,
    scheme_code: req.schemeCode,
    service_date: req.serviceDate || new Date().toISOString().slice(0, 10),
    provider_code: SLADE_PROVIDER_CODE
  }, { headers: authHeaders(token) });
  return data;
}

// ─── Pre-Authorization ────────────────────────────────────────────────────────

export interface PreAuthRequest {
  memberNumber: string;
  schemeCode: string;
  diagnosisCodes: string[];   // ICD-10 codes
  procedureCodes: string[];   // CPT/SNOMED codes
  estimatedCost: number;
  admissionType?: 'inpatient' | 'outpatient' | 'emergency';
  admissionDate?: string;
  notes?: string;
}

/** Request pre-authorization for a procedure/admission */
export async function requestPreAuth(req: PreAuthRequest) {
  const token = await getAccessToken();
  const { data } = await axios.post(`${SLADE_BASE_URL}/preauth/request`, {
    member_number: req.memberNumber,
    scheme_code: req.schemeCode,
    diagnosis_codes: req.diagnosisCodes,
    procedure_codes: req.procedureCodes,
    estimated_cost: req.estimatedCost,
    admission_type: req.admissionType || 'outpatient',
    admission_date: req.admissionDate || new Date().toISOString().slice(0, 10),
    provider_code: SLADE_PROVIDER_CODE,
    notes: req.notes
  }, { headers: authHeaders(token) });
  return data;
}

/** Get status of an existing pre-auth request */
export async function getPreAuthStatus(preAuthId: string) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SLADE_BASE_URL}/preauth/${preAuthId}`, {
    headers: authHeaders(token)
  });
  return data;
}

// ─── Claims ───────────────────────────────────────────────────────────────────

export interface ClaimItem {
  serviceCode: string;
  serviceName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  diagnosisCode?: string;
}

export interface ClaimRequest {
  memberNumber: string;
  schemeCode: string;
  preAuthId?: string;
  visitDate: string;
  dischargeDate?: string;
  diagnosisCodes: string[];
  items: ClaimItem[];
  totalAmount: number;
  invoiceNumber: string;
}

/** Submit a claim for reimbursement */
export async function submitClaim(claim: ClaimRequest) {
  const token = await getAccessToken();
  const { data } = await axios.post(`${SLADE_BASE_URL}/claims/submit`, {
    member_number: claim.memberNumber,
    scheme_code: claim.schemeCode,
    pre_auth_id: claim.preAuthId,
    visit_date: claim.visitDate,
    discharge_date: claim.dischargeDate,
    diagnosis_codes: claim.diagnosisCodes,
    items: claim.items.map(i => ({
      service_code: i.serviceCode,
      service_name: i.serviceName,
      quantity: i.quantity,
      unit_cost: i.unitCost,
      total_cost: i.totalCost,
      diagnosis_code: i.diagnosisCode
    })),
    total_amount: claim.totalAmount,
    invoice_number: claim.invoiceNumber,
    provider_code: SLADE_PROVIDER_CODE
  }, { headers: authHeaders(token) });
  return data;
}

/** Get status of a submitted claim */
export async function getClaimStatus(claimId: string) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SLADE_BASE_URL}/claims/${claimId}`, {
    headers: authHeaders(token)
  });
  return data;
}

/** List all claims for this provider */
export async function listClaims(params?: { status?: string; from?: string; to?: string }) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SLADE_BASE_URL}/claims`, {
    headers: authHeaders(token),
    params: { provider_code: SLADE_PROVIDER_CODE, ...params }
  });
  return data;
}

// ─── Schemes ──────────────────────────────────────────────────────────────────

/** Get list of insurance schemes available on Slade 360 */
export async function getSchemes() {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SLADE_BASE_URL}/schemes`, {
    headers: authHeaders(token)
  });
  return data;
}

/** Get benefit limits for a member under a specific scheme */
export async function getMemberBenefits(memberNumber: string, schemeCode: string) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SLADE_BASE_URL}/members/${memberNumber}/benefits`, {
    headers: authHeaders(token),
    params: { scheme_code: schemeCode }
  });
  return data;
}
