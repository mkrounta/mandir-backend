const express = require('express');

const {
  getPujas,
  getPujaById,
  createPuja,
  updatePuja,
  deletePuja,
  updatePujaStatus,
} = require('../controllers/puja.controller');

const router = express.Router();

router.get('/', getPujas);
router.get('/:id', getPujaById);

router.post('/', createPuja);
router.put('/:id', updatePuja);
router.delete('/:id', deletePuja);

router.patch('/:id/status', updatePujaStatus);

module.exports = router;