const { successResponse, errorResponse } = require('../utils/response');

exports.uploadImage = async (req, res) => {
    try {

        if (!req.file) {
            return errorResponse(res, "Please select an image", 400);
        }

        return successResponse(res, "Image uploaded successfully", {
            filename: req.file.filename,
            path: `/uploads/images/${req.file.filename}`,
            url: `${req.protocol}://${req.get('host')}/uploads/images/${req.file.filename}`
        });

    } catch (error) {
        return errorResponse(res, error.message);
    }
};

exports.uploadAudio = async (req, res) => {
    try {

        if (!req.file) {
            return errorResponse(res, "Please select an audio file", 400);
        }

        return successResponse(res, "Audio uploaded successfully", {
            filename: req.file.filename,
            path: `/uploads/audio/${req.file.filename}`,
            url: `${req.protocol}://${req.get('host')}/uploads/audio/${req.file.filename}`
        });

    } catch (error) {
        return errorResponse(res, error.message);
    }
};