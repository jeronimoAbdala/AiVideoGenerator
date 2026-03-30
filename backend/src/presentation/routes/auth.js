const router          = require('express').Router();
const loginUseCase    = require('../../domain/usecases/auth/LoginUseCase');
const registerUseCase = require('../../domain/usecases/auth/RegisterUseCase');
const authenticate    = require('../middleware/authenticate');
const requireAdmin    = require('../middleware/requireAdmin');
const auditLogRepo    = require('../../infrastructure/db/AuditLogRepository');

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await loginUseCase.execute({ email, password });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/register  (admin only — invite new users)
router.post('/register', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    const user = await registerUseCase.execute({ email, password, name, role, createdByUserId: req.user.id });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout
router.post('/logout', authenticate, async (req, res) => {
  auditLogRepo.create({ userId: req.user.id, action: 'LOGOUT' }).catch(() => {});
  res.json({ ok: true });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
