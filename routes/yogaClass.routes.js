const express = require('express');

const {
  getYogaClasses,
  getYogaClassById,
  createYogaClass,
  updateYogaClass,
  updateYogaClassStatus,
  deleteYogaClass,
} = require('../controllers/yogaClassController');

const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get(
  '/',
  verifyToken,
  getYogaClasses
);

router.get(
  '/:id',
  verifyToken,
  getYogaClassById
);

router.post(
  '/',
  verifyToken,
  createYogaClass
);

router.put(
  '/:id',
  verifyToken,
  updateYogaClass
);

router.patch(
  '/:id/status',
  verifyToken,
  updateYogaClassStatus
);

router.delete(
  '/:id',
  verifyToken,
  deleteYogaClass
);

module.exports = router;