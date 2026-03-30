const router           = require('express').Router();
const listUseCase      = require('../../domain/usecases/users/ListUsersUseCase');
const createUseCase    = require('../../domain/usecases/users/CreateUserUseCase');
const deleteUseCase    = require('../../domain/usecases/users/DeleteUserUseCase');

// GET /api/users
router.get('/', async (req, res, next) => {
  try {
    const result = await listUseCase.execute(req.query);
    res.json(result);
  } catch (err) { next(err); }
});

// POST /api/users
router.post('/', async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    const user = await createUseCase.execute({ email, password, name, role, createdByUserId: req.user.id });
    res.status(201).json({ user });
  } catch (err) { next(err); }
});

// DELETE /api/users/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await deleteUseCase.execute({ id: req.params.id, requestingUserId: req.user.id });
    res.json(result);
  } catch (err) { next(err); }
});

module.exports = router;
