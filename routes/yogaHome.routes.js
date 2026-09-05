const express = require('express');

const {
  getYogaHome,
  updateYogaHomeSettings,

  createYogaHomeBanner,
  updateYogaHomeBanner,
  updateYogaHomeBannerStatus,
  deleteYogaHomeBanner,

  createYogaHomeSection,
  updateYogaHomeSection,
  updateYogaHomeSectionStatus,
  deleteYogaHomeSection,

  createYogaHomeItem,
  updateYogaHomeItem,
  updateYogaHomeItemStatus,
  deleteYogaHomeItem,
} = require('../controllers/yogaHomeController');

const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * =========================================================
 * YOGA HOME SETTINGS
 * =========================================================
 */

router.get(
  '/',
  verifyToken,
  getYogaHome
);

router.put(
  '/settings',
  verifyToken,
  updateYogaHomeSettings
);


/**
 * =========================================================
 * YOGA HOME BANNERS
 * =========================================================
 */

router.post(
  '/banners',
  verifyToken,
  createYogaHomeBanner
);

router.put(
  '/banners/:id',
  verifyToken,
  updateYogaHomeBanner
);

router.patch(
  '/banners/:id/status',
  verifyToken,
  updateYogaHomeBannerStatus
);

router.delete(
  '/banners/:id',
  verifyToken,
  deleteYogaHomeBanner
);


/**
 * =========================================================
 * YOGA HOME SECTIONS
 * =========================================================
 */

router.post(
  '/sections',
  verifyToken,
  createYogaHomeSection
);

router.put(
  '/sections/:id',
  verifyToken,
  updateYogaHomeSection
);

router.patch(
  '/sections/:id/status',
  verifyToken,
  updateYogaHomeSectionStatus
);

router.delete(
  '/sections/:id',
  verifyToken,
  deleteYogaHomeSection
);


/**
 * =========================================================
 * YOGA HOME ITEMS
 * =========================================================
 */

router.post(
  '/sections/:sectionId/items',
  verifyToken,
  createYogaHomeItem
);

router.put(
  '/items/:id',
  verifyToken,
  updateYogaHomeItem
);

router.patch(
  '/items/:id/status',
  verifyToken,
  updateYogaHomeItemStatus
);

router.delete(
  '/items/:id',
  verifyToken,
  deleteYogaHomeItem
);

module.exports = router;