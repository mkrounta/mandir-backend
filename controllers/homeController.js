const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { successResponse, errorResponse } = require('../utils/response');

// Get Home Data
exports.getHome = async (req, res) => {
    try {
        const home = await prisma.homeSettings.findFirst();

        return successResponse(res, "Home data fetched", home);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Home Data (Admin)
exports.updateHome = async (req, res) => {
    try {
        const { banner, quote } = req.body;

        let home = await prisma.homeSettings.findFirst();

        if (!home) {
            home = await prisma.homeSettings.create({
                data: { banner, quote }
            });
        } else {
            home = await prisma.homeSettings.update({
                where: { id: home.id },
                data: { banner, quote }
            });
        }

        return successResponse(res, "Home updated successfully", home);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};