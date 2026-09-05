const express = require('express');

const {
  getYogaTeachers,
  getYogaTeacherById,
  createYogaTeacher,
  updateYogaTeacher,
  updateYogaTeacherStatus,
  deleteYogaTeacher,
} = require('../controllers/yogaTeacherController');

const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET all teachers
 * Search + pagination + status filter
 */
router.get(
  '/',
  verifyToken,
  getYogaTeachers
);

/**
 * GET single teacher
 */
router.get(
  '/:id',
  verifyToken,
  getYogaTeacherById
);

/**
 * CREATE teacher
 */
router.post(
  '/',
  verifyToken,
  createYogaTeacher
);

/**
 * UPDATE teacher
 */
router.put(
  '/:id',
  verifyToken,
  updateYogaTeacher
);

/**
 * TOGGLE teacher status
 */
router.patch(
  '/:id/status',
  verifyToken,
  updateYogaTeacherStatus
);

/**
 * DELETE teacher
 */
router.delete(
  '/:id',
  verifyToken,
  deleteYogaTeacher
);

module.exports = router;