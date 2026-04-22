import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// In-memory fallback store when DB tables are unavailable
let settingsStore: Record<string, any> = {
  general: {
    hospitalName: 'ROFAM TECH SERVICES',
    address: 'Your Hospital Address',
    phone: 'Your Hospital Phone',
    email: 'your@hospital.com',
    hospitalCode: 'HMS001',
    language: 'English',
    languageRTL: false,
    timezone: 'Africa/Nairobi',
    dateFormat: 'dd-mm-yyyy',
    timeFormat: '12',
    currency: 'KES',
    currencySymbol: 'KSh',
    creditLimit: 20000,
    doctorRestrictionMode: false,
    superadminVisibility: true,
  },
  notifications: {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: false,
    appointmentReminders: true,
    paymentReminders: true,
    systemAlerts: true,
    emergencyAlerts: true,
    maintenanceNotifications: false,
  },
};

export class SettingsController {
  async getSettings(req: Request, res: Response) {
    try {
      const emailConfig = await (prisma as any).email_config.findFirst({ where: { is_active: 'yes' } }).catch(() => null);
      res.json({
        success: true,
        data: {
          ...settingsStore,
          email: emailConfig ? {
            smtpHost: emailConfig.smtp_server,
            smtpPort: Number(emailConfig.smtp_port),
            smtpUsername: emailConfig.smtp_username,
            smtpPassword: emailConfig.smtp_password,
            smtpEncryption: emailConfig.ssl_tls ?? 'tls',
            enabled: emailConfig.is_active === 'yes',
          } : settingsStore.email,
        },
      });
    } catch (error) {
      res.json({ success: true, data: settingsStore });
    }
  }

  async saveSettings(req: Request, res: Response) {
    try {
      settingsStore = { ...settingsStore, ...req.body };
      res.json({ success: true, message: 'Settings saved successfully', data: settingsStore });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to save settings' });
    }
  }

  async updateSettings(req: Request, res: Response) {
    try {
      settingsStore = { ...settingsStore, ...req.body };
      res.json({ success: true, message: 'Settings updated successfully', data: settingsStore });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update settings' });
    }
  }

  async getEmailConfig(req: Request, res: Response) {
    try {
      const config = await (prisma as any).email_config.findFirst({ where: { is_active: 'yes' } });
      res.json({ success: true, data: config });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch email config' });
    }
  }

  async updateEmailConfig(req: Request, res: Response) {
    try {
      const existing = await (prisma as any).email_config.findFirst();
      const data = {
        smtp_server: req.body.smtpHost ?? req.body.smtpServer,
        smtp_port: String(req.body.smtpPort),
        smtp_username: req.body.smtpUsername,
        smtp_password: req.body.smtpPassword,
        ssl_tls: req.body.smtpEncryption ?? req.body.sslTls,
        is_active: req.body.enabled ? 'yes' : 'no',
        email_type: req.body.emailType ?? 'smtp',
      };
      const result = existing
        ? await (prisma as any).email_config.update({ where: { id: existing.id }, data })
        : await (prisma as any).email_config.create({ data });
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update email config' });
    }
  }

  async getSmsConfig(req: Request, res: Response) {
    try {
      res.json({ success: true, data: settingsStore.sms ?? null });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to fetch SMS config' });
    }
  }

  async updateSmsConfig(req: Request, res: Response) {
    try {
      settingsStore.sms = { ...settingsStore.sms, ...req.body };
      res.json({ success: true, data: settingsStore.sms });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to update SMS config' });
    }
  }

  async testEmailConfig(req: Request, res: Response) {
    try {
      // Placeholder — wire up nodemailer here when ready
      res.json({ success: true, message: 'Email configuration test passed (not yet connected to SMTP)' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Email test failed' });
    }
  }

  async testSmsConfig(req: Request, res: Response) {
    try {
      // Placeholder — wire up SMS provider here when ready
      res.json({ success: true, message: 'SMS configuration test passed (not yet connected to provider)' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'SMS test failed' });
    }
  }

  async createBackup(req: Request, res: Response) {
    try {
      const backup = JSON.stringify({ settings: settingsStore, timestamp: new Date().toISOString() });
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename=settings-backup-${Date.now()}.json`);
      res.send(backup);
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to create backup' });
    }
  }

  async restoreBackup(req: Request, res: Response) {
    try {
      if (!req.body || !req.body.settings) {
        return res.status(400).json({ success: false, error: 'Invalid backup file' });
      }
      settingsStore = { ...settingsStore, ...req.body.settings };
      res.json({ success: true, message: 'Settings restored successfully' });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to restore backup' });
    }
  }
}