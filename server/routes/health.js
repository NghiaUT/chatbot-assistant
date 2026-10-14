import { Router } from 'express';

const router = Router();

/**
 * GET /api/health
 * Kiểm tra trạng thái hoạt động của server
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
