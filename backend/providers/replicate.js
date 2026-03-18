const BaseProvider = require('./base');

const MODELS = {
  textToVideo: [
    { id: 'minimax/video-01', label: 'Minimax Video-01', description: 'High quality text-to-video' },
    { id: 'lucataco/animate-diff', label: 'AnimateDiff', description: 'Animated GIF-style videos' },
    { id: 'stability-ai/stable-video-diffusion', label: 'Stable Video Diffusion', description: 'From Stability AI' }
  ],
  imageToVideo: [
    { id: 'minimax/video-01', label: 'Minimax Video-01', description: 'High quality image animation' },
    { id: 'stability-ai/stable-video-diffusion', label: 'Stable Video Diffusion', description: 'Animate images smoothly' }
  ],
  videoEdit: [
    { id: 'arielreplicate/controlnet-temporalnet', label: 'ControlNet TemporalNet', description: 'Consistent video stylization' },
    { id: 'fffiloni/video-retalking', label: 'Video ReTalking', description: 'Face and expression editing' }
  ]
};

class ReplicateProvider extends BaseProvider {
  getClient() {
    const Replicate = require('replicate');
    return new Replicate({ auth: this.config.replicate.apiToken });
  }

  async submitTextToVideo({ prompt, model = 'minimax/video-01', options = {} }) {
    const replicate = this.getClient();
    const prediction = await replicate.predictions.create({
      model,
      input: { prompt, ...options }
    });
    return prediction.id;
  }

  async submitImageToVideo({ imageUrl, prompt = '', model = 'minimax/video-01', options = {} }) {
    const replicate = this.getClient();
    const prediction = await replicate.predictions.create({
      model,
      input: { image: imageUrl, prompt: prompt || undefined, ...options }
    });
    return prediction.id;
  }

  async submitVideoEdit({ videoUrl, prompt, model = 'arielreplicate/controlnet-temporalnet', options = {} }) {
    const replicate = this.getClient();
    const prediction = await replicate.predictions.create({
      model,
      input: { video: videoUrl, prompt, ...options }
    });
    return prediction.id;
  }

  async pollJob(externalJobId) {
    const replicate = this.getClient();
    const prediction = await replicate.predictions.get(externalJobId);

    const statusMap = {
      starting: 'pending',
      processing: 'processing',
      succeeded: 'completed',
      failed: 'failed',
      canceled: 'failed'
    };

    const outputUrl = Array.isArray(prediction.output)
      ? prediction.output[prediction.output.length - 1]
      : prediction.output;

    return {
      status: statusMap[prediction.status] || 'processing',
      videoUrl: outputUrl || null,
      error: prediction.error || null
    };
  }

  getModels() {
    return MODELS;
  }

  validateConfig() {
    const missing = [];
    if (!this.config.replicate.apiToken) missing.push('REPLICATE_API_TOKEN');
    return { valid: missing.length === 0, missingKeys: missing };
  }
}

module.exports = ReplicateProvider;
