const express = require('express');

const {
  getYogaClassSchedules,
  createYogaClassSchedule,
  updateYogaClassSchedule,
  updateYogaClassScheduleStatus,
  deleteYogaClassSchedule,
} = require('../controllers/yogaClassScheduleController');

const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();


/**
 * CLASS SCHEDULES
 */

router.get(
  '/classes/:classId/schedules',
  verifyToken,
  getYogaClassSchedules
);

router.post(
  '/classes/:classId/schedules',
  verifyToken,
  createYogaClassSchedule
);


/**
 * INDIVIDUAL SCHEDULE
 */

router.put(
  '/schedules/:id',
  verifyToken,
  updateYogaClassSchedule
);

router.patch(
  '/schedules/:id/status',
  verifyToken,
  updateYogaClassScheduleStatus
);

router.delete(
  '/schedules/:id',
  verifyToken,
  deleteYogaClassSchedule
);


module.exports = router;