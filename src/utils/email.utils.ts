import { Resend } from 'resend';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    // If no API key, skip email sending (development mode)
    if (!resend) {
      console.warn('Email service not configured. Skipping email send for:', options.to);
      return;
    }

    await resend.emails.send({
      from: options.from || 'Hospital Management <noreply@yourdomain.com>',
      to: options.to,
      subject: options.subject,
      html: options.html
    });
  } catch (error) {
    console.error('Email sending failed:', error);
    // Don't throw - allow registration to continue even if email fails
    console.warn('Continuing registration despite email failure');
  }
};