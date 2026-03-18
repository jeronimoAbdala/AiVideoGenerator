const express = require('express');
const videoStore = require('../services/videoStore');

const router = express.Router();

router.get('/', (req, res) => {
  res.json(videoStore.getAll());
});

router.get('/:id', (req, res, next) => {
  const video = videoStore.get(req.params.id);
  if (!video) return next({ status: 404, message: 'Video not found' });
  res.json(video);
});

router.delete('/:id', (req, res, next) => {
  const video = videoStore.get(req.params.id);
  if (!video) return next({ status: 404, message: 'Video not found' });
  videoStore.delete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
