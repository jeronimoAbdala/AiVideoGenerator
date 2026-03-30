const path   = require('path');
const router = require('express').Router();
const { uploadImage } = require('../../../middleware/upload');
const createUseCase   = require('../../domain/usecases/presentations/CreatePresentationUseCase');
const listUseCase     = require('../../domain/usecases/presentations/ListPresentationsUseCase');
const getUseCase      = require('../../domain/usecases/presentations/GetPresentationUseCase');
const deleteUseCase   = require('../../domain/usecases/presentations/DeletePresentationUseCase');
const generateUseCase = require('../../domain/usecases/generations/GeneratePresentationUseCase');

// GET /api/presentations
router.get('/', async (req, res, next) => {
  try {
    const result = await listUseCase.execute({
      ...req.query,
      userId: req.user.id,
      role:   req.user.role
    });
    res.json(result);
  } catch (err) { next(err); }
});

// POST /api/presentations
router.post('/', (req, res, next) => {
  uploadImage(req, res, async (uploadErr) => {
    if (uploadErr) return next(uploadErr);
    try {
      const { title, basePrompt = '', model, durationSeconds } = req.body;
      const sourceImagePath = req.file ? req.file.path : null;

      const { presentation, generation } = await createUseCase.execute({
        title, basePrompt, sourceImagePath, userId: req.user.id
      });

      generateUseCase.execute({
        generationId:    generation.id,
        prompt:          basePrompt,
        model:           model || 'veo-2.0-generate-001',
        durationSeconds: parseInt(durationSeconds, 10) || 5,
        imagePath:       sourceImagePath,
        userId:          req.user.id
      }).catch(err => console.error('[generate] submit error:', err.message));

      res.status(201).json({ presentation, generation });
    } catch (err) { next(err); }
  });
});

// GET /api/presentations/:id
router.get('/:id', async (req, res, next) => {
  try {
    const result = await getUseCase.execute({ id: req.params.id });
    res.json(result);
  } catch (err) { next(err); }
});

// DELETE /api/presentations/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await deleteUseCase.execute({
      id:     req.params.id,
      userId: req.user.id,
      role:   req.user.role
    });
    res.json(result);
  } catch (err) { next(err); }
});

module.exports = router;
