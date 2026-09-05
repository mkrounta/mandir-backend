const express = require("express");
const router = express.Router();

const {
    getAartiBhajans,
    getAartiBhajanDetail,
    addAartiBhajan,
    updateAartiBhajan,
    deleteAartiBhajan,
} = require("../controllers/aartiBhajanController");

const { verifyToken } = require("../middleware/authMiddleware");

// Public APIs
router.get("/", getAartiBhajans);
router.get("/:id", getAartiBhajanDetail);

// Admin APIs
router.post("/", verifyToken, addAartiBhajan);
router.put("/:id", verifyToken, updateAartiBhajan);
router.delete("/:id", verifyToken, deleteAartiBhajan);

module.exports = router;