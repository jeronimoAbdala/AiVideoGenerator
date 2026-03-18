const GoogleProvider = require('./google');
const config = require('../config');

const PROVIDER_META = {
  google: {
    class: GoogleProvider,
    label: 'Google AI Studio (Veo)',
    capabilities: ['textToVideo', 'imageToVideo']
  }
};

function getProvider(name) {
  const meta = PROVIDER_META[name];
  if (!meta) throw new Error(`Unknown provider: ${name}`);
  const cfg = config.getConfig();
  return new meta.class(cfg);
}

function listProviders() {
  const cfg = config.getConfig();
  return Object.entries(PROVIDER_META).map(([name, meta]) => {
    const instance = new meta.class(cfg);
    const validation = instance.validateConfig();
    const models = instance.getModels();
    return {
      name,
      label: meta.label,
      capabilities: meta.capabilities,
      configured: validation.valid,
      missingKeys: validation.missingKeys,
      models
    };
  });
}

module.exports = { getProvider, listProviders, PROVIDER_META };
