/**
 * Bulk SMS Integration via Africa's Talking
 * Handles single and bulk SMS for appointment reminders, lab results, etc.
 */
import axios from 'axios';

const AT_API_KEY = process.env.AT_API_KEY!;
const AT_USERNAME = process.env.AT_USERNAME || 'sandbox';
const AT_SENDER_ID = process.env.AT_SENDER_ID || '';

const AT_BASE_URL = AT_USERNAME === 'sandbox'
  ? 'https://api.sandbox.africastalking.com/version1'
  : 'https://api.africastalking.com/version1';

export interface SmsMessage {
  to: string | string[];  // Phone(s) in format +254XXXXXXXXX
  message: string;
  from?: string;
}

export interface SmsResult {
  recipients: Array<{
    number: string;
    status: string;
    messageId: string;
    cost: string;
  }>;
}

/** Send SMS to one or multiple recipients */
export async function sendSms(params: SmsMessage): Promise<SmsResult> {
  const recipients = Array.isArray(params.to) ? params.to.join(',') : params.to;

  const payload = new URLSearchParams({
    username: AT_USERNAME,
    to: recipients,
    message: params.message,
    ...(params.from || AT_SENDER_ID ? { from: params.from || AT_SENDER_ID } : {})
  });

  const { data } = await axios.post(`${AT_BASE_URL}/messaging`, payload.toString(), {
    headers: {
      apiKey: AT_API_KEY,
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });

  return data.SMSMessageData;
}

/** Pre-built SMS templates for common hospital events */
export const smsTemplates = {
  appointmentReminder: (patientName: string, date: string, doctor: string) =>
    `Dear ${patientName}, reminder: appointment on ${date} with Dr. ${doctor}. Reply CANCEL to cancel.`,

  labResultReady: (patientName: string, testName: string) =>
    `Dear ${patientName}, your ${testName} results are ready. Please visit the hospital to collect them.`,

  billReady: (patientName: string, amount: number, billNo: string) =>
    `Dear ${patientName}, your bill #${billNo} of KES ${amount} is ready. Visit billing or pay via M-PESA.`,

  dischargeNotice: (patientName: string, date: string) =>
    `Dear ${patientName}, your discharge has been processed on ${date}. Thank you for choosing our hospital.`,

  paymentConfirmation: (patientName: string, amount: number, ref: string) =>
    `Dear ${patientName}, payment of KES ${amount} received. Reference: ${ref}. Thank you.`
};
