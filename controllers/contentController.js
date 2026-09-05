const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const {
    successResponse,
    errorResponse,
} = require("../utils/response");

// =====================================
// Get All Content
// =====================================
exports.getContents = async (req, res) => {
    try {

        const contents = await prisma.contentItem.findMany({
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                subcategory: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
            orderBy: {
                id: "desc",
            },
        });

        return successResponse(
            res,
            "Content fetched successfully",
            contents
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// =====================================
// Get Content Detail
// =====================================
exports.getContentDetail = async (req, res) => {
    try {

        const { id } = req.params;

        const content = await prisma.contentItem.findUnique({
            where: {
                id: Number(id),
            },
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                subcategory: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        if (!content) {
            return errorResponse(res, "Content not found", 404);
        }

        return successResponse(
            res,
            "Content fetched successfully",
            content
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// =====================================
// Add Content
// =====================================
exports.addContent = async (req, res) => {
    try {

        const {
            title,
            description,
            image,
            audio,
            videoUrl,
            pdf,
            categoryId,
            subcategoryId,
        } = req.body;

        if (!title) {
            return errorResponse(res, "Title is required", 400);
        }

        if (!categoryId) {
            return errorResponse(res, "Category is required", 400);
        }

        if (!subcategoryId) {
            return errorResponse(res, "Subcategory is required", 400);
        }

        const category = await prisma.category.findUnique({
            where: {
                id: Number(categoryId),
            },
        });

        if (!category) {
            return errorResponse(res, "Category not found", 404);
        }

        const subcategory = await prisma.subcategory.findUnique({
            where: {
                id: Number(subcategoryId),
            },
        });

        if (!subcategory) {
            return errorResponse(res, "Subcategory not found", 404);
        }

        const content = await prisma.contentItem.create({
            data: {
                title,
                description,
                image,
                audio,
                videoUrl,
                pdf,
                categoryId: Number(categoryId),
                subcategoryId: Number(subcategoryId),
            },
        });

        return successResponse(
            res,
            "Content added successfully",
            content
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// =====================================
// Update Content
// =====================================
exports.updateContent = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            title,
            description,
            image,
            audio,
            videoUrl,
            pdf,
            categoryId,
            subcategoryId,
            status,
        } = req.body;

        const existing = await prisma.contentItem.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "Content not found", 404);
        }

        const content = await prisma.contentItem.update({
            where: {
                id: Number(id),
            },
            data: {
                title,
                description,
                image,
                audio,
                videoUrl,
                pdf,
                categoryId: Number(categoryId),
                subcategoryId: Number(subcategoryId),
                status,
            },
        });

        return successResponse(
            res,
            "Content updated successfully",
            content
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// =====================================
// Delete Content
// =====================================
exports.deleteContent = async (req, res) => {
    try {

        const { id } = req.params;

        const existing = await prisma.contentItem.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "Content not found", 404);
        }

        await prisma.contentItem.delete({
            where: {
                id: Number(id),
            },
        });

        return successResponse(
            res,
            "Content deleted successfully"
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};