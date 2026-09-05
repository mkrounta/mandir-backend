const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const {
    successResponse,
    errorResponse,
} = require("../utils/response");

// ======================================
// Get List
// ======================================
exports.getAartiBhajans = async (req, res) => {
    try {

        const { type } = req.query;

        const where = {};

        if (type) {
            where.type = type;
        }

        const records = await prisma.aartiBhajan.findMany({
            where,
            orderBy: {
                id: "desc",
            },
        });

        return successResponse(
            res,
            "Data fetched successfully",
            records
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ======================================
// Detail
// ======================================
exports.getAartiBhajanDetail = async (req, res) => {
    try {

        const { id } = req.params;

        const record = await prisma.aartiBhajan.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!record) {
            return errorResponse(res, "Record not found", 404);
        }

        return successResponse(
            res,
            "Data fetched successfully",
            record
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ======================================
// Add
// ======================================
exports.addAartiBhajan = async (req, res) => {
    try {

        const {
            title,
            description,
            content,
            audio,
            image,
            type,
        } = req.body;

        if (!title) {
            return errorResponse(res, "Title is required", 400);
        }

        if (!type) {
            return errorResponse(res, "Type is required", 400);
        }

        const duplicate = await prisma.aartiBhajan.findFirst({
            where: {
                title,
                type,
            },
        });

        if (duplicate) {
            return errorResponse(
                res,
                "Record already exists",
                400
            );
        }

        const record = await prisma.aartiBhajan.create({
            data: {
                title,
                description,
                content,
                audio,
                image,
                type,
            },
        });

        return successResponse(
            res,
            "Record added successfully",
            record
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ======================================
// Update
// ======================================
exports.updateAartiBhajan = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            title,
            description,
            content,
            audio,
            image,
            type,
            status,
        } = req.body;

        const existing = await prisma.aartiBhajan.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "Record not found", 404);
        }

        const duplicate = await prisma.aartiBhajan.findFirst({
            where: {
                title,
                type,
                NOT: {
                    id: Number(id),
                },
            },
        });

        if (duplicate) {
            return errorResponse(
                res,
                "Record already exists",
                400
            );
        }

        const record = await prisma.aartiBhajan.update({
            where: {
                id: Number(id),
            },
            data: {
                title,
                description,
                content,
                audio,
                image,
                type,
                status,
            },
        });

        return successResponse(
            res,
            "Record updated successfully",
            record
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ======================================
// Delete
// ======================================
exports.deleteAartiBhajan = async (req, res) => {
    try {

        const { id } = req.params;

        const existing = await prisma.aartiBhajan.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "Record not found", 404);
        }

        await prisma.aartiBhajan.delete({
            where: {
                id: Number(id),
            },
        });

        return successResponse(
            res,
            "Record deleted successfully"
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};