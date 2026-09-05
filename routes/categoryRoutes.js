const express = require("express");
const router = express.Router();

const {
    getCategories,
    addCategory,
    updateCategory,
    deleteCategory,
} = require("../controllers/categoryController");

const { verifyToken } = require("../middleware/authMiddleware");

// Get all categories
router.get("/", getCategories);

// Add category
router.post("/", verifyToken, addCategory);

// Update category
router.put("/:id", verifyToken, updateCategory);

// Delete category
router.delete("/:id", verifyToken, deleteCategory);

module.exports = router;