const { v4: uuidv4 } = require('uuid');
const jobStore = require('./jobStore');
const videoStore = require('./videoStore');
const { getProvider } = require('../providers/registry');
const logger = require('../utils/logger');
const ora = require('ora');
const usageTracker = require('./usageTracker');

const POLL_INTERVAL_MS = 5000;

let timer = null;
let spinner = null;

async function tick() {
  const pending = jobStore.getPending();
  if (pending.length === 0) {
    if (spinner) {
      spinner.stop();
      spinner = null;
    }
    return;
  }

  if (!spinner) {
    spinner = ora(`Procesando ${pending.length} video(s)...`).start();
  } else {
    spinner.text = `Procesando ${pending.length} video(s)...`;
    spinner.render();
  }

  await Promise.allSettled(pending.map(job => processJob(job)));
}

async function processJob(job) {
  try {
    const provider = getProvider(job.provider);
    const result = await provider.pollJob(job.externalJobId);

    if (result.status === job.status) return; // no change

    const updated = jobStore.save({ ...job, status: result.status, error: result.error || null });

    if (result.status === 'completed' && result.videoUrl) {
      const video = {
        id: uuidv4(),
        jobId: job.id,
        provider: job.provider,
        model: job.model,
        type: job.type,
        prompt: job.prompt,
        videoUrl: result.videoUrl,
        createdAt: new Date().toISOString()
      };
      videoStore.save(video);
      jobStore.save({ ...updated, videoId: video.id, videoUrl: result.videoUrl });
      // Track Veo usage — default 5s duration when not stored in options
      usageTracker.track({
        model:           job.model || 'veo-2.0-generate-001',
        type:            'video',
        durationSeconds: job.options?.durationSeconds || 5,
        prompt:          job.prompt || ''
      });
      if (spinner) { spinner.stop(); spinner = null; }
      logger.success(`¡Video procesado con éxito! (Job: ${job.id} → Video: ${video.id})`);
    } else if (result.status === 'failed') {
      if (spinner) { spinner.stop(); spinner = null; }
      logger.error(`Error al procesar el video (Job: ${job.id}): ${result.error}`);
    }
  } catch (err) {
    if (spinner) { spinner.stop(); spinner = null; }
    logger.error(`Error al consultar estado del job ${job.id}:`, err.message);
  }
}

const jobQueue = {
  start() {
    if (timer) return;
    logger.info('Cola de trabajos iniciada (verificando cada 5s)');
    timer = setInterval(tick, POLL_INTERVAL_MS);
  },

  stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  },

  async createJob({ type, provider, model, prompt, externalJobId, imageFileId, videoFileId, options }) {
    const job = {
      id: uuidv4(),
      type,
      provider,
      model,
      prompt: prompt || '',
      externalJobId,
      imageFileId: imageFileId || null,
      videoFileId: videoFileId || null,
      options: options || {},
      status: 'pending',
      videoUrl: null,
      videoId: null,
      error: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return jobStore.save(job);
  }
};

module.exports = jobQueue;
