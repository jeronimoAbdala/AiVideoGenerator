const router   = require('express').Router();
const repo     = require('../../infrastructure/db/PromptTemplateRepository');
const { NotFoundError, ValidationError } = require('../../core/errors');

// GET /api/templates — list caller's templates
router.get('/', async (req, res, next) => {
  try {
    const templates = await repo.findByUser(req.user.id);
    res.json(templates);
  } catch (err) { next(err); }
});

// POST /api/templates — create template
router.post('/', async (req, res, next) => {
  try {
    const { name, prompt } = req.body;
    if (!name?.trim()) throw new ValidationError('name is required');
    if (!prompt?.trim()) throw new ValidationError('prompt is required');
    const template = await repo.create({ userId: req.user.id, name: name.trim(), prompt: prompt.trim() });
    res.status(201).json(template);
  } catch (err) { next(err); }
});

// DELETE /api/templates/:id — delete own template
router.delete('/:id', async (req, res, next) => {
  try {
    const tpl = await repo.findByIdAndUser(req.params.id, req.user.id);
    if (!tpl) throw new NotFoundError('Template not found');
    await repo.delete(req.params.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

module.exports = router;
