/**
 * Abstract base class for AI video generation providers.
 * All providers must extend this class and implement all methods.
 */
class BaseProvider {
  constructor(config) {
    this.config = config;
  }

  /**
   * Submit a text-to-video generation job.
   * @returns {Promise<string>} externalJobId
   */
  async submitTextToVideo({ prompt, model, options = {} }) {
    throw new Error(`${this.constructor.name}: submitTextToVideo not implemented`);
  }

  /**
   * Submit an image-to-video generation job.
   * @returns {Promise<string>} externalJobId
   */
  async submitImageToVideo({ imageUrl, prompt, model, options = {} }) {
    throw new Error(`${this.constructor.name}: submitImageToVideo not implemented`);
  }

  /**
   * Submit a video editing job.
   * @returns {Promise<string>} externalJobId
   */
  async submitVideoEdit({ videoUrl, prompt, model, options = {} }) {
    throw new Error(`${this.constructor.name}: submitVideoEdit not implemented`);
  }

  /**
   * Poll the status of an external job.
   * @returns {Promise<{ status: 'pending'|'processing'|'completed'|'failed', videoUrl?: string, error?: string }>}
   */
  async pollJob(externalJobId) {
    throw new Error(`${this.constructor.name}: pollJob not implemented`);
  }

  /**
   * Return available models grouped by task type.
   * @returns {{ textToVideo: Model[], imageToVideo: Model[], videoEdit: Model[] }}
   */
  getModels() {
    throw new Error(`${this.constructor.name}: getModels not implemented`);
  }

  /**
   * Validate that the provider config has all required keys.
   * @returns {{ valid: boolean, missingKeys: string[] }}
   */
  validateConfig() {
    throw new Error(`${this.constructor.name}: validateConfig not implemented`);
  }
}

module.exports = BaseProvider;
