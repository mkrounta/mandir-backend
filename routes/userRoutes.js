const express = require('express');
const router = express.Router();

const { registerUser, loginUser, getUsers, updateUserStatus, updateUser,} = require('../controllers/userController');

const { verifyToken } = require("../middleware/authMiddleware");

router.post('/register', registerUser);
router.post('/login', loginUser);

// Admin APIs
router.get("/", verifyToken, getUsers);
router.patch("/:id/status", verifyToken, updateUserStatus);

router.patch("/:id", verifyToken, updateUser);


module.exports = router;