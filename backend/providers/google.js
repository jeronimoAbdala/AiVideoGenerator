const BaseProvider = require('./base');

const MODELS = {
  textToVideo: [
    { id: 'veo-2.0-generate-001', label: 'Veo 2', description: 'Alta calidad, hasta 8s' },
    { id: 'veo-3.0-generate-preview', label: 'Veo 3 (Preview)', description: 'Próxima generación, incluye audio' }
  ],
  imageToVideo: [
    { id: 'veo-2.0-generate-001', label: 'Veo 2', description: 'Anima imágenes con alta fidelidad' },
    { id: 'veo-3.0-generate-preview', label: 'Veo 3 (Preview)', description: 'Animación de imágenes de última generación' }
  ],
  videoEdit: []
};

class GoogleProvider extends BaseProvider {
  getClient() {
    const { GoogleGenAI } = require('@google/genai');
    return new GoogleGenAI({ apiKey: this.config.google.apiKey });
  }

  async submitTextToVideo({ prompt, model = 'veo-2.0-generate-001', options = {} }) {
    const ai = this.getClient();
    const operation = await ai.models.generateVideos({
      model,
      prompt,
      config: {
        numberOfVideos: 1,
        durationSeconds: options.durationSeconds || 5,
        aspectRatio: options.aspectRatio || '16:9',
        personGeneration: options.personGeneration || 'allow_adult'
      }
    });
    // Returns operation name like "operations/xxx"
    return operation.name;
  }

  async submitImageToVideo({ imageUrl, prompt = '', model = 'veo-2.0-generate-001', options = {} }) {
    const ai = this.getClient();

    // Fetch image bytes from local upload URL
    let imageInput;
    if (imageUrl.startsWith('http://localhost') || imageUrl.startsWith('http://127.0.0.1')) {
      const fs = require('fs');
      const path = require('path');
      const filename = imageUrl.split('/uploads/')[1];
      const localPath = path.join(__dirname, '../data/uploads', filename);
      const imageBytes = fs.readFileSync(localPath).toString('base64');
      // Detect mime type from extension
      const ext = path.extname(filename).toLowerCase();
      const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      imageInput = { imageBytes, mimeType };
    } else {
      imageInput = { imageUri: imageUrl, mimeType: 'image/jpeg' };
    }

    const operation = await ai.models.generateVideos({
      model,
      prompt: prompt || 'Animate this image with natural motion',
      image: imageInput,
      config: {
        numberOfVideos: 1,
        durationSeconds: options.durationSeconds || 5,
        aspectRatio: options.aspectRatio || '16:9'
      }
    });
    return operation.name;
  }

  async submitVideoEdit({ videoUrl, prompt, model, options }) {
    throw new Error('Google Veo no soporta edición de video directamente. Usa texto a video con un prompt descriptivo.');
  }

  async pollJob(operationName) {
    const ai = this.getClient();
    const { GenerateVideosOperation } = require('@google/genai');
    // getVideosOperation requires a GenerateVideosOperation instance (not a plain string)
    const opObj = new GenerateVideosOperation();
    opObj.name = operationName;
    const operation = await ai.operations.getVideosOperation({ operation: opObj });

    if (!operation.done) {
      return { status: 'processing', videoUrl: null, error: null };
    }

    if (operation.error) {
      return {
        status: 'failed',
        videoUrl: null,
        error: operation.error.message || 'Generation failed'
      };
    }

    const videos = operation.response?.generatedVideos;
    if (!videos || videos.length === 0) {
      return { status: 'failed', videoUrl: null, error: 'No videos in response' };
    }

    // The video URI requires the API key to download
    const rawUri = videos[0].video?.uri;
    const videoUrl = rawUri
      ? `${rawUri}&key=${this.config.google.apiKey}`
      : null;

    return { status: 'completed', videoUrl, error: null };
  }

  getModels() {
    return MODELS;
  }

  validateConfig() {
    const missing = [];
    if (!this.config.google.apiKey) missing.push('GEMINI_API_KEY');
    return { valid: missing.length === 0, missingKeys: missing };
  }
}

module.exports = GoogleProvider;
