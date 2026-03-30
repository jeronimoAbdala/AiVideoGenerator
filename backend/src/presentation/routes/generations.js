const router            = require('express').Router();
const statusUseCase     = require('../../domain/usecases/generations/GetGenerationStatusUseCase');
const regenerateUseCase = require('../../domain/usecases/generations/RegenerateWithObservationsUseCase');

// GET /api/generations/:id/status
router.get('/:id/status', async (req, res, next) => {
  try {
    const result = await statusUseCase.execute({ id: req.params.id });
    res.json(result);
  } catch (err) { next(err); }
});

// POST /api/generations/:id/regenerate
router.post('/:id/regenerate', async (req, res, next) => {
  try {
    const { model } = req.body;
    const newGen = await regenerateUseCase.execute({
      generationId: req.params.id,
      model,
      userId: req.user.id
    });
    res.status(201).json(newGen);
  } catch (err) { next(err); }
});

module.exports = router;
