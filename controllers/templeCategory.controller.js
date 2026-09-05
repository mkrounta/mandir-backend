const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/temple-categories
const getTempleCategories = async (req, res, next) => {
  try {
    const categories = await prisma.templeCategory.findMany({
      where: {
        status: true,
      },
      orderBy: {
        displayOrder: 'asc',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple categories fetched successfully',
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/temple-categories
const createTempleCategory = async (req, res, next) => {
  try {
    const {
      name,
      description,
      image,
      displayOrder,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    const category = await prisma.templeCategory.create({
      data: {
        name: name.trim(),
        description: description || null,
        image: image || null,
        displayOrder: Number(displayOrder) || 0,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Temple category created successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/temple-categories/:id
const updateTempleCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      });
    }

    const {
      name,
      description,
      image,
      displayOrder,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    const category = await prisma.templeCategory.update({
      where: {
        id,
      },
      data: {
        name: name.trim(),
        description: description || null,
        image: image || null,
        displayOrder:
          displayOrder !== undefined
            ? Number(displayOrder)
            : undefined,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple category updated successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/temple-categories/:id
const deleteTempleCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      });
    }

    const category = await prisma.templeCategory.findUnique({
      where: {
        id,
      },
      include: {
        temples: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Temple category not found',
      });
    }

    if (category.temples.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a category assigned to temples',
      });
    }

    await prisma.templeCategory.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/temple-categories/:id/status
const updateTempleCategoryStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID',
      });
    }

    const category = await prisma.templeCategory.findUnique({
      where: {
        id,
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Temple category not found',
      });
    }

    const updatedCategory = await prisma.templeCategory.update({
      where: {
        id,
      },
      data: {
        status: !category.status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple category status updated successfully',
      data: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTempleCategories,
  createTempleCategory,
  updateTempleCategory,
  deleteTempleCategory,
  updateTempleCategoryStatus,
};