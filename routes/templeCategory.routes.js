const express = require('express');

const {
  getTempleCategories,
  createTempleCategory,
  updateTempleCategory,
  deleteTempleCategory,
  updateTempleCategoryStatus,
} = require('../controllers/templeCategory.controller');

const router = express.Router();

router.get('/', getTempleCategories);
router.post('/', createTempleCategory);
router.put('/:id', updateTempleCategory);
router.delete('/:id', deleteTempleCategory);
router.patch('/:id/status', updateTempleCategoryStatus);

module.exports = router;