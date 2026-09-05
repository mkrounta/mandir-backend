const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const { successResponse, errorResponse } = require("../utils/response");

// Get Mandir Information
exports.getMandir = async (req, res) => {
    try {

        const mandir = await prisma.mandirInformation.findFirst();

        return successResponse(
            res,
            "Mandir information fetched successfully",
            mandir
        );

    } catch (error) {
        return errorResponse(res, error.message);
    }
};


// Update Mandir Information
exports.updateMandir = async (req, res) => {
    try {

        const {
            name,
            description,
            history,
            openingTime,
            closingTime,
            image
        } = req.body;

        if (!name) {
            return errorResponse(res, "Mandir name is required", 400);
        }

        if (!openingTime) {
            return errorResponse(res, "Opening time is required", 400);
        }

        if (!closingTime) {
            return errorResponse(res, "Closing time is required", 400);
        }

        let mandir = await prisma.mandirInformation.findFirst();

        if (!mandir) {

            mandir = await prisma.mandirInformation.create({
                data: {
                    name,
                    description,
                    history,
                    openingTime,
                    closingTime,
                    image
                }
            });

        } else {

            mandir = await prisma.mandirInformation.update({
                where: {
                    id: mandir.id
                },
                data: {
                    name,
                    description,
                    history,
                    openingTime,
                    closingTime,
                    image
                }
            });

        }

        return successResponse(
            res,
            "Mandir information updated successfully",
            mandir
        );

    } catch (error) {
        return errorResponse(res, error.message);
    }
};