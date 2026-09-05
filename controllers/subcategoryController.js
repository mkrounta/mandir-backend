const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const {
    successResponse,
    errorResponse,
} = require("../utils/response");

// ===============================
// Get All Subcategories
// ===============================
exports.getSubcategories = async (req, res) => {
    try {

        const subcategories = await prisma.subcategory.findMany({
            include: {
                category: {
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
            "Subcategories fetched successfully",
            subcategories
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ===============================
// Add Subcategory
// ===============================
exports.addSubcategory = async (req, res) => {
    try {

        const { name, categoryId } = req.body;

        if (!name) {
            return errorResponse(res, "Subcategory name is required", 400);
        }

        if (!categoryId) {
            return errorResponse(res, "Category is required", 400);
        }

        const category = await prisma.category.findUnique({
            where: {
                id: Number(categoryId),
            },
        });

        if (!category) {
            return errorResponse(res, "Category not found", 404);
        }

        const exists = await prisma.subcategory.findFirst({
            where: {
                name,
                categoryId: Number(categoryId),
            },
        });

        if (exists) {
            return errorResponse(
                res,
                "Subcategory already exists in this category",
                400
            );
        }

        const subcategory = await prisma.subcategory.create({
            data: {
                name,
                categoryId: Number(categoryId),
            },
        });

        return successResponse(
            res,
            "Subcategory added successfully",
            subcategory
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ===============================
// Update Subcategory
// ===============================
exports.updateSubcategory = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            name,
            categoryId,
            status,
        } = req.body;

        const existing = await prisma.subcategory.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "Subcategory not found", 404);
        }

        const category = await prisma.category.findUnique({
            where: {
                id: Number(categoryId),
            },
        });

        if (!category) {
            return errorResponse(res, "Category not found", 404);
        }

        const duplicate = await prisma.subcategory.findFirst({
            where: {
                name,
                categoryId: Number(categoryId),
                NOT: {
                    id: Number(id),
                },
            },
        });

        if (duplicate) {
            return errorResponse(
                res,
                "Subcategory already exists in this category",
                400
            );
        }

        const subcategory = await prisma.subcategory.update({
            where: {
                id: Number(id),
            },
            data: {
                name,
                categoryId: Number(categoryId),
                status,
            },
        });

        return successResponse(
            res,
            "Subcategory updated successfully",
            subcategory
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};

// ===============================
// Delete Subcategory
// ===============================
exports.deleteSubcategory = async (req, res) => {
    try {

        const { id } = req.params;

        const existing = await prisma.subcategory.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "Subcategory not found", 404);
        }

        await prisma.subcategory.delete({
            where: {
                id: Number(id),
            },
        });

        return successResponse(
            res,
            "Subcategory deleted successfully"
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};