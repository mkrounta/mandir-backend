const multer = require('multer');
const path = require('path');

// Image Storage
const imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/images');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Audio Storage
const audioStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/audio');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Filters
const imageFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image')) {
        cb(null, true);
    } else {
        cb(new Error('Only images allowed'), false);
    }
};

const audioFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('audio')) {
        cb(null, true);
    } else {
        cb(new Error('Only audio allowed'), false);
    }
};

const uploadImage = multer({ storage: imageStorage, fileFilter: imageFilter });
const uploadAudio = multer({ storage: audioStorage, fileFilter: audioFilter });

module.exports = {
    uploadImage,
    uploadAudio
};