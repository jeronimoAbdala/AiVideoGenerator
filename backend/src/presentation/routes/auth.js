const router       = require('express').Router();
const loginUseCase = require('../../domain/usecases/auth/LoginUseCase');
const authenticate = require('../middleware/authenticate');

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

// GET /api/auth/me  (verify token + get profile)
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.admin });
});

module.exports = router;
