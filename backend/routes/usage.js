const express = require('express');
const usageTracker = require('../services/usageTracker');

const router = express.Router();

// GET /api/usage — full stats + last 10 requests
router.get('/', (req, res) => {
  res.json(usageTracker.getStats());
});

// DELETE /api/usage — reset all tracked data
router.delete('/', (req, res) => {
  usageTracker.reset();
  res.json({ ok: true });
});

module.exports = router;
