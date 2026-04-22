/**
 * SHA HIE (Social Health Authority - Health Information Exchange)
 * Kenya's national health information exchange for patient data sharing,
 * NHIF/SHA claims, and inter-facility referrals.
 */
import axios from 'axios';

const SHA_BASE_URL = process.env.SHA_ENV === 'production'
  ? 'https://api.sha.go.ke/hie/v1'
  : 'https://sandbox.sha.go.ke/hie/v1';

const SHA_CLIENT_ID = process.env.SHA_CLIENT_ID!;
const SHA_CLIENT_SECRET = process.env.SHA_CLIENT_SECRET!;
const SHA_FACILITY_CODE = process.env.SHA_FACILITY_CODE!;

async function getAccessToken(): Promise<string> {
  const { data } = await axios.post(`${SHA_BASE_URL}/oauth/token`, {
    grant_type: 'client_credentials',
    client_id: SHA_CLIENT_ID,
    client_secret: SHA_CLIENT_SECRET
  });
  return data.access_token;
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}`, 'X-Facility-Code': SHA_FACILITY_CODE };
}

/** Verify a patient's SHA/NHIF membership */
export async function verifyMember(idNumber: string) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SHA_BASE_URL}/members/verify`, {
    params: { idNumber, facilityCode: SHA_FACILITY_CODE },
    headers: authHeaders(token)
  });
  return data;
}

/** Pre-authorize a service/procedure for a SHA member */
export async function preAuthorize(params: {
  memberId: string;
  serviceCode: string;
  serviceName: string;
  icdCode: string;
  estimatedCost: number;
}) {
  const token = await getAccessToken();
  const { data } = await axios.post(`${SHA_BASE_URL}/preauth`, {
    facilityCode: SHA_FACILITY_CODE,
    ...params
  }, { headers: authHeaders(token) });
  return data;
}

/** Submit a claim to SHA for reimbursement */
export async function submitClaim(claim: {
  memberId: string;
  visitDate: string;
  dischargeDate?: string;
  diagnosisCodes: string[];
  procedureCodes: string[];
  totalAmount: number;
  items: Array<{ code: string; name: string; qty: number; unitCost: number }>;
}) {
  const token = await getAccessToken();
  const { data } = await axios.post(`${SHA_BASE_URL}/claims`, {
    facilityCode: SHA_FACILITY_CODE,
    ...claim
  }, { headers: authHeaders(token) });
  return data;
}

/** Check status of a submitted claim */
export async function getClaimStatus(claimId: string) {
  const token = await getAccessToken();
  const { data } = await axios.get(`${SHA_BASE_URL}/claims/${claimId}`, {
    headers: authHeaders(token)
  });
  return data;
}

/** Create an inter-facility referral */
export async function createReferral(params: {
  patientId: string;
  fromFacility: string;
  toFacility: string;
  reason: string;
  urgency: 'routine' | 'urgent' | 'emergency';
  notes?: string;
}) {
  const token = await getAccessToken();
  const { data } = await axios.post(`${SHA_BASE_URL}/referrals`, params, {
    headers: authHeaders(token)
  });
  return data;
}
