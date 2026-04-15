const path   = require('path');
const fs     = require('fs');
const config = require('../../core/config');

class GoogleVeoAdapter {
  /** Read API key — prefers settings.json override, falls back to env var */
  _getApiKey() {
    try {
      const settingsPath = path.resolve(__dirname, '../../../data/settings.json');
      const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
      if (settings.geminiApiKey) return settings.geminiApiKey;
    } catch {
      // file not found or invalid JSON — use env var
    }
    return config.gemini.apiKey;
  }

  getClient() {
    const { GoogleGenAI } = require('@google/genai');
    return new GoogleGenAI({ apiKey: this._getApiKey() });
  }

  async submitTextToVideo({ prompt, model = 'veo-2.0-generate-001', durationSeconds = 5, aspectRatio = '16:9' }) {
    const ai = this.getClient();
    const operation = await ai.models.generateVideos({
      model,
      prompt,
      config: {
        numberOfVideos: 1,
        durationSeconds,
        aspectRatio,
        personGeneration: 'allow_adult'
      }
    });
    // Returns operation name like "operations/xxx"
    return operation.name;
  }

  async submitImageToVideo({ imagePath, prompt = '', model = 'veo-2.0-generate-001', durationSeconds = 5, aspectRatio = '16:9' }) {
    const fs   = require('fs');
    const path = require('path');
    const ai   = this.getClient();

    const ext      = path.extname(imagePath).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    const imageBytes = fs.readFileSync(imagePath).toString('base64');

    const operation = await ai.models.generateVideos({
      model,
      prompt: prompt || 'Animate this image with natural, fluid motion',
      image:  { imageBytes, mimeType },
      config: {
        numberOfVideos: 1,
        durationSeconds,
        aspectRatio
      }
    });
    return operation.name;
  }

  async pollJob(operationName) {
    const ai = this.getClient();
    const { GenerateVideosOperation } = require('@google/genai');

    // SDK requires a GenerateVideosOperation instance (not a plain string)
    const opObj = new GenerateVideosOperation();
    opObj.name = operationName;

    const operation = await ai.operations.getVideosOperation({ operation: opObj });

    if (!operation.done) {
      return { status: 'processing', videoUrl: null };
    }

    if (operation.error) {
      return { status: 'failed', videoUrl: null, error: operation.error.message || 'Generation failed' };
    }

    const videos = operation.response?.generatedVideos;
    if (!videos?.length) {
      return { status: 'failed', videoUrl: null, error: 'No videos in response' };
    }

    const rawUri = videos[0].video?.uri;
    const videoUrl = rawUri ? `${rawUri}&key=${config.gemini.apiKey}` : null;

    return { status: 'completed', videoUrl };
  }
}

module.exports = new GoogleVeoAdapter();
