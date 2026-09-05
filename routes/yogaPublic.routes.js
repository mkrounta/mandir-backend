const express = require('express');

const {
  getYogaHome,

  getYogaTeachers,
  getYogaTeacherById,

  getYogaClasses,
  getYogaClassById,
  getYogaClassSchedules,

  getYogaRetreats,
  getYogaRetreatById,

  getYogaWorkshops,
  getYogaWorkshopById,

  getYogaPrograms,
  getYogaProgramById,
} = require('../controllers/yogaPublicController');

const router = express.Router();


// =====================================================
// HOME
// =====================================================

router.get(
  '/home',
  getYogaHome
);


// =====================================================
// TEACHERS
// =====================================================

router.get(
  '/teachers',
  getYogaTeachers
);

router.get(
  '/teachers/:id',
  getYogaTeacherById
);


// =====================================================
// CLASSES
// =====================================================

router.get(
  '/classes',
  getYogaClasses
);

router.get(
  '/classes/:id/schedules',
  getYogaClassSchedules
);

router.get(
  '/classes/:id',
  getYogaClassById
);


// =====================================================
// RETREATS
// =====================================================

router.get(
  '/retreats',
  getYogaRetreats
);

router.get(
  '/retreats/:id',
  getYogaRetreatById
);


// =====================================================
// WORKSHOPS
// =====================================================

router.get(
  '/workshops',
  getYogaWorkshops
);

router.get(
  '/workshops/:id',
  getYogaWorkshopById
);


// =====================================================
// PROGRAMS
// =====================================================

router.get(
  '/programs',
  getYogaPrograms
);

router.get(
  '/programs/:id',
  getYogaProgramById
);


module.exports = router;