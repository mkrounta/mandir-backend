exports.successResponse = (res, message, data = {}) => {
    return res.json({
        success: true,
        message,
        data
    });
};

exports.errorResponse = (res, message, status = 500) => {
    return res.status(status).json({
        success: false,
        message
    });
};