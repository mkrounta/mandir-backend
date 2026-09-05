const express = require("express");

const router = express.Router();

const {
  getAdminUsers,
  updateUser,
} = require("../controllers/adminUser.controller");

const { verifyToken } = require("../middleware/authMiddleware");

// =====================================================
// ADMIN USERS
// =====================================================

// GET /api/admin/users
// Pagination + Search
router.get("/", verifyToken, getAdminUsers);

// PATCH /api/admin/users/:id
// Update complete user
router.patch("/:id", verifyToken, updateUser);

module.exports = router;