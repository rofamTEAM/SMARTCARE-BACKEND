import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { initiateStkPush, queryStkStatus } from '../integrations/mpesa';

const prisma = new PrismaClient();

/** POST /api/v1/mpesa/stk-push — initiate payment from patient's phone */
export const stkPush = async (req: Request, res: Response) => {
  try {
    const { phone, amount, accountRef, description } = req.body;
    if (!phone || !amount || !accountRef) {
      res.status(400).json({ success: false, message: 'phone, amount, and accountRef are required' });
      return;
    }
    const result = await initiateStkPush({ phone, amount: Number(amount), accountRef, description: description || 'Hospital Payment' });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'M-PESA STK push failed', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** GET /api/v1/mpesa/status/:checkoutRequestId — query STK push status */
export const stkStatus = async (req: Request, res: Response) => {
  try {
    const result = await queryStkStatus(req.params.checkoutRequestId);
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to query M-PESA status', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

/** POST /api/v1/mpesa/callback — Safaricom callback (no auth required) */
export const mpesaCallback = async (req: Request, res: Response) => {
  try {
    const { Body } = req.body;
    const stk = Body?.stkCallback;

    if (!stk) { res.json({ ResultCode: 0, ResultDesc: 'Accepted' }); return; }

    const resultCode = stk.ResultCode;
    const checkoutRequestId = stk.CheckoutRequestID;
    const merchantRequestId = stk.MerchantRequestID;

    if (resultCode === 0) {
      // Payment successful — extract metadata
      const items = stk.CallbackMetadata?.Item || [];
      const get = (name: string) => items.find((i: any) => i.Name === name)?.Value;

      const amount = get('Amount');
      const mpesaCode = get('MpesaReceiptNumber');
      const phone = get('PhoneNumber');
      const transDate = get('TransactionDate');

      // Log to console (in production, save to DB or trigger payment recording)
      console.log('M-PESA payment confirmed:', { checkoutRequestId, merchantRequestId, amount, mpesaCode, phone, transDate });
    } else {
      console.log('M-PESA payment failed:', { checkoutRequestId, resultCode, desc: stk.ResultDesc });
    }

    res.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    console.error('M-PESA callback error:', error);
    res.json({ ResultCode: 0, ResultDesc: 'Accepted' }); // Always respond 200 to Safaricom
  }
};
