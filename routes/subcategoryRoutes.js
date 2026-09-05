const express = require("express");
const router = express.Router();

const {
    getSubcategories,
    addSubcategory,
    updateSubcategory,
    deleteSubcategory,
} = require("../controllers/subcategoryController");

const { verifyToken } = require("../middleware/authMiddleware");

// Get All Subcategories
router.get("/", getSubcategories);

// Add Subcategory
router.post("/", verifyToken, addSubcategory);

// Update Subcategory
router.put("/:id", verifyToken, updateSubcategory);

// Delete Subcategory
router.delete("/:id", verifyToken, deleteSubcategory);

module.exports = router;