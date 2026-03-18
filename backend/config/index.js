const path = require('path');
const fs = require('fs');

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const settingsPath = path.join(__dirname, '../data/settings.json');

function loadSettings() {
  try {
    if (fs.existsSync(settingsPath)) {
      return JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function saveSettings(settings) {
  const dir = path.dirname(settingsPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
}

function getConfig() {
  const saved = loadSettings();
  return {
    port: parseInt(process.env.PORT || '3001', 10),
    google: {
      apiKey: saved.geminiApiKey || process.env.GEMINI_API_KEY || ''
    },
    defaultProvider: saved.defaultProvider || process.env.DEFAULT_PROVIDER || 'google'
  };
}

module.exports = {
  ...getConfig(),
  getConfig,
  saveSettings,
  loadSettings
};
