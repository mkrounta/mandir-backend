const express = require("express");
const router = express.Router();

const {
    getContents,
    getContentDetail,
    addContent,
    updateContent,
    deleteContent,
} = require("../controllers/contentController");

const { verifyToken } = require("../middleware/authMiddleware");

// Public APIs
router.get("/", getContents);
router.get("/:id", getContentDetail);

// Admin APIs
router.post("/", verifyToken, addContent);
router.put("/:id", verifyToken, updateContent);
router.delete("/:id", verifyToken, deleteContent);

module.exports = router;