const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const {
    successResponse,
    errorResponse,
} = require("../utils/response");


// Get Categories
exports.getCategories = async (req, res) => {
    try {

        const categories = await prisma.category.findMany({
            orderBy: {
                id: "desc",
            },
        });

        return successResponse(
            res,
            "Categories fetched successfully",
            categories
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};


// Add Category
exports.addCategory = async (req, res) => {
    try {

        const { name } = req.body;

        if (!name) {
            return errorResponse(res, "Category name is required", 400);
        }

        const exists = await prisma.category.findFirst({
            where: {
                name,
            },
        });

        if (exists) {
            return errorResponse(
                res,
                "Category already exists",
                400
            );
        }

        const category = await prisma.category.create({
            data: {
                name,
            },
        });

        return successResponse(
            res,
            "Category added successfully",
            category
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};


// Update Category
exports.updateCategory = async (req, res) => {
    try {

        const { id } = req.params;

        const { name, status } = req.body;

        if (!name) {
            return errorResponse(res, "Category name is required", 400);
        }


        const existingCategory = await prisma.category.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existingCategory) {
            return errorResponse(res, "Category not found", 404);
        }

        const category = await prisma.category.update({
            where: {
                id: Number(id),
            },
            data: {
                name,
                status,
            },
        });

        return successResponse(
            res,
            "Category updated successfully",
            category
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};


// Delete Category
exports.deleteCategory = async (req, res) => {
    try {

        const { id } = req.params;

        await prisma.category.delete({
            where: {
                id: Number(id),
            },
        });

        return successResponse(
            res,
            "Category deleted successfully"
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};