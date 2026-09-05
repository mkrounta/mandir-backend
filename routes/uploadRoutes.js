const express = require('express');
const router = express.Router();

const {
    uploadImage,
    uploadAudio
} = require('../controllers/uploadController');

const {
    uploadImage: imageUpload,
    uploadAudio: audioUpload
} = require('../middleware/upload');

const { verifyToken } = require('../middleware/authMiddleware');

router.post(
    '/image',
    verifyToken,
    imageUpload.single('image'),
    uploadImage
);

router.post(
    '/audio',
    verifyToken,
    audioUpload.single('audio'),
    uploadAudio
);

module.exports = router;