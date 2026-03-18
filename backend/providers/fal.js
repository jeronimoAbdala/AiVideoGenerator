const BaseProvider = require('./base');

const MODELS = {
  textToVideo: [
    { id: 'fal-ai/kling-video/v1/standard/text-to-video', label: 'Kling v1 Standard', description: 'Fast, affordable text-to-video' },
    { id: 'fal-ai/kling-video/v1.5/pro/text-to-video', label: 'Kling v1.5 Pro', description: 'Professional quality' },
    { id: 'fal-ai/minimax-video/image-to-video', label: 'Minimax (text)', description: 'High quality, cinematic' },
    { id: 'fal-ai/cogvideox-5b', label: 'CogVideoX 5B', description: 'Open source, fast generation' }
  ],
  imageToVideo: [
    { id: 'fal-ai/kling-video/v1/standard/image-to-video', label: 'Kling v1 Standard', description: 'Animate images quickly' },
    { id: 'fal-ai/kling-video/v1.5/pro/image-to-video', label: 'Kling v1.5 Pro', description: 'Pro image animation' },
    { id: 'fal-ai/stable-video', label: 'Stable Video', description: 'SVD image animation' }
  ],
  videoEdit: []
};

class FalProvider extends BaseProvider {
  getClient() {
    const { fal } = require('@fal-ai/client');
    fal.config({ credentials: this.config.fal.key });
    return fal;
  }

  async submitTextToVideo({ prompt, model = 'fal-ai/kling-video/v1/standard/text-to-video', options = {} }) {
    const fal = this.getClient();
    const result = await fal.queue.submit(model, {
      input: { prompt, ...options }
    });
    // fal returns { request_id }
    return `${model}::${result.request_id}`;
  }

  async submitImageToVideo({ imageUrl, prompt = '', model = 'fal-ai/kling-video/v1/standard/image-to-video', options = {} }) {
    const fal = this.getClient();
    const result = await fal.queue.submit(model, {
      input: { image_url: imageUrl, prompt: prompt || undefined, ...options }
    });
    return `${model}::${result.request_id}`;
  }

  async submitVideoEdit({ videoUrl, prompt, model, options }) {
    throw new Error('FAL.ai does not support video editing. Use Replicate instead.');
  }

  async pollJob(externalJobId) {
    const fal = this.getClient();
    // externalJobId format: "modelId::requestId"
    const [modelId, requestId] = externalJobId.split('::');

    const statusResult = await fal.queue.status(modelId, { requestId, logs: false });

    const statusMap = {
      IN_QUEUE: 'pending',
      IN_PROGRESS: 'processing',
      COMPLETED: 'completed',
      FAILED: 'failed'
    };

    let videoUrl = null;
    if (statusResult.status === 'COMPLETED') {
      const result = await fal.queue.result(modelId, { requestId });
      videoUrl = result?.video?.url || result?.video_url || null;
    }

    return {
      status: statusMap[statusResult.status] || 'processing',
      videoUrl,
      error: statusResult.error || null
    };
  }

  getModels() {
    return MODELS;
  }

  validateConfig() {
    const missing = [];
    if (!this.config.fal.key) missing.push('FAL_KEY');
    return { valid: missing.length === 0, missingKeys: missing };
  }
}

module.exports = FalProvider;
