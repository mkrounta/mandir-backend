const express = require('express');

const {
  getYogaPrograms,
  getYogaProgramById,
  createYogaProgram,
  updateYogaProgram,
  updateYogaProgramStatus,
  deleteYogaProgram,
} = require('../controllers/yogaProgramController');

const {
  verifyToken,
} = require('../middleware/authMiddleware');

const router = express.Router();


// GET ALL
router.get(
  '/',
  verifyToken,
  getYogaPrograms
);


// GET SINGLE
router.get(
  '/:id',
  verifyToken,
  getYogaProgramById
);


// CREATE
router.post(
  '/',
  verifyToken,
  createYogaProgram
);


// UPDATE
router.put(
  '/:id',
  verifyToken,
  updateYogaProgram
);


// STATUS
router.patch(
  '/:id/status',
  verifyToken,
  updateYogaProgramStatus
);


// DELETE
router.delete(
  '/:id',
  verifyToken,
  deleteYogaProgram
);


module.exports = router;