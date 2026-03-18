const BaseProvider = require('./base');

const MODELS = {
  textToVideo: [
    { id: 'gen3a_turbo', label: 'Gen-3 Alpha Turbo', description: 'Fast, high quality' },
    { id: 'gen3a', label: 'Gen-3 Alpha', description: 'Highest quality, slower' }
  ],
  imageToVideo: [
    { id: 'gen3a_turbo', label: 'Gen-3 Alpha Turbo', description: 'Fast animation from image' },
    { id: 'gen3a', label: 'Gen-3 Alpha', description: 'High quality animation' }
  ],
  videoEdit: []
};

class RunwayProvider extends BaseProvider {
  getClient() {
    const { default: RunwayML } = require('@runwayml/sdk');
    return new RunwayML({ apiKey: this.config.runway.apiKey });
  }

  async submitTextToVideo({ prompt, model = 'gen3a_turbo', options = {} }) {
    const client = this.getClient();
    const task = await client.imageToVideo.create({
      model,
      promptText: prompt,
      duration: options.duration || 5,
      ratio: options.ratio || '1280:720'
    });
    return task.id;
  }

  async submitImageToVideo({ imageUrl, prompt = '', model = 'gen3a_turbo', options = {} }) {
    const client = this.getClient();
    const task = await client.imageToVideo.create({
      model,
      promptImage: imageUrl,
      promptText: prompt || undefined,
      duration: options.duration || 5,
      ratio: options.ratio || '1280:720'
    });
    return task.id;
  }

  async submitVideoEdit({ videoUrl, prompt, model, options }) {
    throw new Error('Runway does not support video editing. Use Replicate instead.');
  }

  async pollJob(externalJobId) {
    const client = this.getClient();
    const task = await client.tasks.retrieve(externalJobId);

    const statusMap = {
      PENDING: 'pending',
      RUNNING: 'processing',
      SUCCEEDED: 'completed',
      FAILED: 'failed',
      CANCELLED: 'failed'
    };

    return {
      status: statusMap[task.status] || 'processing',
      videoUrl: task.output?.[0] || null,
      error: task.failure || null
    };
  }

  getModels() {
    return MODELS;
  }

  validateConfig() {
    const missing = [];
    if (!this.config.runway.apiKey) missing.push('RUNWAY_API_KEY');
    return { valid: missing.length === 0, missingKeys: missing };
  }
}

module.exports = RunwayProvider;
