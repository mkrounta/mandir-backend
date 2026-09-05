const express = require('express');

const {
  getTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple,
  updateTempleStatus,
} = require('../controllers/temple.controller');

const router = express.Router();

router.get('/', getTemples);
router.get('/:id', getTempleById);

router.post('/', createTemple);
router.put('/:id', updateTemple);
router.delete('/:id', deleteTemple);

router.patch('/:id/status', updateTempleStatus);

module.exports = router;