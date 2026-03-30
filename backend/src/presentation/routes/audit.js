const router          = require('express').Router();
const requireAdmin    = require('../middleware/requireAdmin');
const getStatsUseCase = require('../../domain/usecases/usage/GetAuditStatsUseCase');
const auditLogRepo    = require('../../infrastructure/db/AuditLogRepository');

// GET /api/audit/stats  — usage stats from audit log + generation table
router.get('/stats', async (req, res, next) => {
  try {
    const result = await getStatsUseCase.execute({ userId: req.user.id, role: req.user.role });
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/audit/logs  (admin only — all users)
router.get('/logs', requireAdmin, async (req, res, next) => {
  try {
    const logs = await auditLogRepo.findRecent({ limit: 50 });
    res.json({ logs });
  } catch (err) { next(err); }
});

module.exports = router;
