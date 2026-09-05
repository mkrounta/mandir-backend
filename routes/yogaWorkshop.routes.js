const express = require('express');

const {
  getYogaWorkshops,
  getYogaWorkshopById,
  createYogaWorkshop,
  updateYogaWorkshop,
  updateYogaWorkshopStatus,
  deleteYogaWorkshop,
} = require('../controllers/yogaWorkshopController');

const {
  verifyToken,
} = require('../middleware/authMiddleware');

const router = express.Router();


// GET ALL
router.get(
  '/',
  verifyToken,
  getYogaWorkshops
);


// GET SINGLE
router.get(
  '/:id',
  verifyToken,
  getYogaWorkshopById
);


// CREATE
router.post(
  '/',
  verifyToken,
  createYogaWorkshop
);


// UPDATE
router.put(
  '/:id',
  verifyToken,
  updateYogaWorkshop
);


// STATUS
router.patch(
  '/:id/status',
  verifyToken,
  updateYogaWorkshopStatus
);


// DELETE
router.delete(
  '/:id',
  verifyToken,
  deleteYogaWorkshop
);


module.exports = router;