const express = require('express');
const { listProviders, getProvider } = require('../providers/registry');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    res.json(listProviders());
  } catch (err) {
    next(err);
  }
});

router.get('/:name/models', (req, res, next) => {
  try {
    const provider = getProvider(req.params.name);
    res.json(provider.getModels());
  } catch (err) {
    next({ status: 404, message: err.message });
  }
});

module.exports = router;
