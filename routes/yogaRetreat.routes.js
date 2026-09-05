const express = require('express');

const {
  getYogaRetreats,
  getYogaRetreatById,
  createYogaRetreat,
  updateYogaRetreat,
  updateYogaRetreatStatus,
  deleteYogaRetreat,
} = require('../controllers/yogaRetreatController');

const {
  verifyToken,
} = require('../middleware/authMiddleware');

const router = express.Router();


router.get(
  '/',
  verifyToken,
  getYogaRetreats
);


router.get(
  '/:id',
  verifyToken,
  getYogaRetreatById
);


router.post(
  '/',
  verifyToken,
  createYogaRetreat
);


router.put(
  '/:id',
  verifyToken,
  updateYogaRetreat
);


router.patch(
  '/:id/status',
  verifyToken,
  updateYogaRetreatStatus
);


router.delete(
  '/:id',
  verifyToken,
  deleteYogaRetreat
);


module.exports = router;