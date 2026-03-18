const express = require('express');
const jobStore = require('../services/jobStore');
const jobQueue = require('../services/jobQueue');
const fileStore = require('../services/fileStore');
const { getProvider } = require('../providers/registry');

const router = express.Router();

// POST /api/jobs — create a new generation job
router.post('/', async (req, res, next) => {
  try {
    const { type, provider, model, prompt, imageFileId, videoFileId, options } = req.body;

    if (!type || !provider) {
      return next({ status: 400, message: 'type and provider are required' });
    }

    const providerInstance = getProvider(provider);
    const validation = providerInstance.validateConfig();
    if (!validation.valid) {
      return next({ status: 400, message: `Provider ${provider} not configured. Missing: ${validation.missingKeys.join(', ')}` });
    }

    let externalJobId;

    if (type === 'text-to-video') {
      if (!prompt) return next({ status: 400, message: 'prompt is required for text-to-video' });
      externalJobId = await providerInstance.submitTextToVideo({ prompt, model, options });

    } else if (type === 'image-to-video') {
      if (!imageFileId) return next({ status: 400, message: 'imageFileId is required for image-to-video' });
      const imageUrl = fileStore.getPublicUrl(imageFileId);
      externalJobId = await providerInstance.submitImageToVideo({ imageUrl, prompt, model, options });

    } else if (type === 'video-edit') {
      if (!videoFileId) return next({ status: 400, message: 'videoFileId is required for video-edit' });
      if (!prompt) return next({ status: 400, message: 'prompt is required for video-edit' });
      const videoUrl = fileStore.getPublicUrl(videoFileId);
      externalJobId = await providerInstance.submitVideoEdit({ videoUrl, prompt, model, options });

    } else {
      return next({ status: 400, message: `Unknown type: ${type}` });
    }

    const job = await jobQueue.createJob({
      type, provider, model, prompt, externalJobId, imageFileId, videoFileId, options
    });

    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
});

// GET /api/jobs — list all jobs
router.get('/', (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  res.json(jobStore.getAll(filter));
});

// GET /api/jobs/:id — get a single job
router.get('/:id', (req, res, next) => {
  const job = jobStore.get(req.params.id);
  if (!job) return next({ status: 404, message: 'Job not found' });
  res.json(job);
});

// DELETE /api/jobs/:id — delete a job
router.delete('/:id', (req, res, next) => {
  const job = jobStore.get(req.params.id);
  if (!job) return next({ status: 404, message: 'Job not found' });
  jobStore.delete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
