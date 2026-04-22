import { Router, Request, Response } from 'express';
import { VoiceAgentMonitoring } from '../services/voiceAgentMonitoring.service';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All monitoring endpoints require admin authentication
router.use(authenticate);
router.use(requireRole(['admin', 'super_admin']));

/**
 * Get comprehensive dashboard metrics
 */
router.get('/dashboard', async (req: Request, res: Response) => {
  try {
    const metrics = await VoiceAgentMonitoring.getDashboardMetrics();
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({
      success: false,
      message: 'Error getting dashboard metrics',
      error: errorMsg
    });
  }
});

/**
 * Get tool performance metrics
 */
router.get('/tools', async (req: Request, res: Response) => {
  try {
    const metrics = await VoiceAgentMonitoring.getToolMetrics();
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({
      success: false,
      message: 'Error getting tool metrics',
      error: errorMsg
    });
  }
});

/**
 * Get user activity metrics
 */
router.get('/users', async (req: Request, res: Response) => {
  try {
    const metrics = await VoiceAgentMonitoring.getUserMetrics();
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({
      success: false,
      message: 'Error getting user metrics',
      error: errorMsg
    });
  }
});

/**
 * Trigger anomaly check
 */
router.post('/check-anomalies', async (req: Request, res: Response) => {
  try {
    await VoiceAgentMonitoring.checkForAnomalies();
    res.json({
      success: true,
      message: 'Anomaly check completed'
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({
      success: false,
      message: 'Error checking for anomalies',
      error: errorMsg
    });
  }
});

export default router;
