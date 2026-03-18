const express = require('express');
const config = require('../config');

const router = express.Router();

function maskKey(key) {
  if (!key || key.length <= 4) return key ? '****' : '';
  return '****' + key.slice(-4);
}

router.get('/', (req, res) => {
  const cfg = config.getConfig();
  res.json({
    geminiApiKey: maskKey(cfg.google.apiKey),
    defaultProvider: cfg.defaultProvider
  });
});

router.post('/', (req, res) => {
  const { geminiApiKey, defaultProvider } = req.body;
  const current = config.loadSettings();

  const updated = { ...current };
  if (geminiApiKey !== undefined && !geminiApiKey.includes('****')) updated.geminiApiKey = geminiApiKey;
  if (defaultProvider) updated.defaultProvider = defaultProvider;

  config.saveSettings(updated);
  res.json({ ok: true });
});

module.exports = router;
