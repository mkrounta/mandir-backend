const express = require('express');
const router = express.Router();

const { getHome, updateHome } = require('../controllers/homeController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', getHome);
router.post('/update', verifyToken, updateHome);

module.exports = router;