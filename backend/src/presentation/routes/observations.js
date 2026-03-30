const router       = require('express').Router();
const addUseCase    = require('../../domain/usecases/observations/AddObservationUseCase');
const deleteUseCase = require('../../domain/usecases/observations/DeleteObservationUseCase');

// POST /api/generations/:generationId/observations
router.post('/generations/:generationId/observations', async (req, res, next) => {
  try {
    const { timestampMs, text } = req.body;
    const obs = await addUseCase.execute({
      generationId: req.params.generationId,
      timestampMs,
      text,
      userId: req.user.id
    });
    res.status(201).json(obs);
  } catch (err) { next(err); }
});

// DELETE /api/observations/:id
router.delete('/observations/:id', async (req, res, next) => {
  try {
    const result = await deleteUseCase.execute({ id: req.params.id });
    res.json(result);
  } catch (err) { next(err); }
});

module.exports = router;
