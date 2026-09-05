const express = require("express");
const router = express.Router();

const {
    getMandir,
    updateMandir
} = require("../controllers/mandirController");

const { verifyToken } = require("../middleware/authMiddleware");

router.get("/", getMandir);

router.post(
    "/update",
    verifyToken,
    updateMandir
);

module.exports = router;