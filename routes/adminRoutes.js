const express = require('express');
const router = express.Router();

const { registerAdmin, loginAdmin } = require('../controllers/adminController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/register', registerAdmin);
router.post('/login', loginAdmin);

router.get('/profile', verifyToken, (req, res) => {
    res.json({
        message: "Protected route accessed",
        admin: req.admin
    });
});

module.exports = router;