const express = require('express');

const router = express.Router();

const {
  getHome,
  updateHome,

  getAdminHome,
  updateHomeSettings,

  createHomeSection,
  updateHomeSection,
  updateHomeSectionStatus,
  deleteHomeSection,

  createHomeItem,
  updateHomeItem,
  updateHomeItemStatus,
  deleteHomeItem,
} = require('../controllers/homeController');

const {
  verifyToken
} = require('../middleware/authMiddleware');

console.log('getAdminHome:', typeof getAdminHome);
console.log('updateHomeSettings:', typeof updateHomeSettings);
console.log('createHomeSection:', typeof createHomeSection);
console.log('updateHomeSection:', typeof updateHomeSection);
console.log('updateHomeSectionStatus:', typeof updateHomeSectionStatus);
console.log('deleteHomeSection:', typeof deleteHomeSection);
console.log('createHomeItem:', typeof createHomeItem);
console.log('updateHomeItem:', typeof updateHomeItem);
console.log('updateHomeItemStatus:', typeof updateHomeItemStatus);
console.log('deleteHomeItem:', typeof deleteHomeItem);


// =====================================================
// PUBLIC HOME API
// =====================================================

// Get active Home data for Flutter
router.get('/', getHome);


// =====================================================
// ADMIN HOME SETTINGS
// =====================================================

// Get complete Home data for Admin
router.get(
  '/admin',
  verifyToken,
  getAdminHome
);

// Update Home greeting/settings
router.put(
  '/settings',
  verifyToken,
  updateHomeSettings
);


// =====================================================
// LEGACY / COMPLETE HOME UPDATE
// =====================================================

// Existing API - keep working
router.post(
  '/update',
  verifyToken,
  updateHome
);


// =====================================================
// HOME SECTIONS
// =====================================================

// Create section
router.post(
  '/sections',
  verifyToken,
  createHomeSection
);

// Update section
router.put(
  '/sections/:id',
  verifyToken,
  updateHomeSection
);

// Enable / Disable section
router.patch(
  '/sections/:id/status',
  verifyToken,
  updateHomeSectionStatus
);

// Delete section
router.delete(
  '/sections/:id',
  verifyToken,
  deleteHomeSection
);


// =====================================================
// HOME ITEMS
// =====================================================

// Create item inside section
router.post(
  '/sections/:sectionId/items',
  verifyToken,
  createHomeItem
);

// Update item
router.put(
  '/items/:id',
  verifyToken,
  updateHomeItem
);

// Enable / Disable item
router.patch(
  '/items/:id/status',
  verifyToken,
  updateHomeItemStatus
);

// Delete item
router.delete(
  '/items/:id',
  verifyToken,
  deleteHomeItem
);


module.exports = router;