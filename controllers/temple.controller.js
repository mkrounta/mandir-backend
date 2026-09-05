const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const calculateDistance = (
  latitude1,
  longitude1,
  latitude2,
  longitude2
) => {
  const earthRadiusKm = 6371;

  const latDifference =
    ((latitude2 - latitude1) * Math.PI) / 180;

  const longitudeDifference =
    ((longitude2 - longitude1) * Math.PI) / 180;

  const a =
    Math.sin(latDifference / 2) *
      Math.sin(latDifference / 2) +
    Math.cos((latitude1 * Math.PI) / 180) *
      Math.cos((latitude2 * Math.PI) / 180) *
      Math.sin(longitudeDifference / 2) *
      Math.sin(longitudeDifference / 2);

  const c =
    2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

/**
 * GET /api/temples
 * Get all active temples
 */

const getTemples = async (req, res, next) => {
  try {
    const {
      search,
      categoryId,
      popular,
      status,
      latitude,
      longitude,
      radius,
    } = req.query;

    const where = {};

    // -----------------------------
    // STATUS
    // -----------------------------

    if (status === 'all') {
      // Return both active and inactive temples.
      // Mainly useful for Admin.
    } else if (status !== undefined) {
      where.status = status === 'true';
    } else {
      // Public app
      where.status = true;
    }

    // -----------------------------
    // SEARCH
    // -----------------------------

    if (search && search.trim()) {
      const searchTerm = search.trim();

      where.OR = [
        {
          name: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          city: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          state: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          address: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
      ];
    }

    // -----------------------------
    // CATEGORY
    // -----------------------------

    if (categoryId) {
      const parsedCategoryId = Number(categoryId);

      if (Number.isNaN(parsedCategoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID',
        });
      }

      where.categoryId = parsedCategoryId;
    }

    // -----------------------------
    // POPULAR
    // -----------------------------

    if (popular !== undefined) {
      where.isPopular = popular === 'true';
    }

    // -----------------------------
    // GET TEMPLES
    // -----------------------------

    const temples = await prisma.temple.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: [
        {
          displayOrder: 'asc',
        },
        {
          createdAt: 'desc',
        },
      ],
    });

    // -----------------------------
    // NEARBY / DISTANCE
    // -----------------------------

    let responseData = temples;

    const hasLatitude = latitude !== undefined;
    const hasLongitude = longitude !== undefined;

    if (hasLatitude || hasLongitude) {
      if (!hasLatitude || !hasLongitude) {
        return res.status(400).json({
          success: false,
          message: 'Both latitude and longitude are required',
        });
      }

      const userLatitude = Number(latitude);
      const userLongitude = Number(longitude);

      if (
        Number.isNaN(userLatitude) ||
        Number.isNaN(userLongitude)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid latitude or longitude',
        });
      }

      const maxRadius =
        radius !== undefined ? Number(radius) : 500;

      if (Number.isNaN(maxRadius) || maxRadius <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid radius',
        });
      }

      responseData = temples
        .filter((temple) => {
          return (
            temple.latitude !== null &&
            temple.longitude !== null
          );
        })
        .map((temple) => {
          const templeLatitude = Number(temple.latitude);
          const templeLongitude = Number(temple.longitude);

          const distance = calculateDistance(
            userLatitude,
            userLongitude,
            templeLatitude,
            templeLongitude
          );

          return {
            ...temple,
            distance: Number(distance.toFixed(2)),
          };
        })
        .filter((temple) => temple.distance <= maxRadius)
        .sort((a, b) => a.distance - b.distance);
    }

    res.status(200).json({
      success: true,
      message: 'Temples fetched successfully',
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/temples/:id
 * Get single temple detail
 */
const getTempleById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid temple ID',
      });
    }

    const temple = await prisma.temple.findUnique({
      where: {
        id,
      },
      include: {
        category: true,
        timings: {
          where: {
            status: true,
          },
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    });

    if (!temple) {
      return res.status(404).json({
        success: false,
        message: 'Temple not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Temple fetched successfully',
      data: temple,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/temples
 * Create a new temple
 */
const createTemple = async (req, res, next) => {
  try {
    const {
      name,
      description,
      history,
      image,
      address,
      city,
      state,
      country,
      latitude,
      longitude,
      contactNumber,
      rating,
      reviewCount,
      isPopular,
      categoryId,
      displayOrder,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Temple name is required',
      });
    }

    // Validate category if provided
    if (categoryId !== undefined && categoryId !== null && categoryId !== '') {
      const parsedCategoryId = Number(categoryId);

      if (Number.isNaN(parsedCategoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID',
        });
      }

      const category = await prisma.templeCategory.findUnique({
        where: {
          id: parsedCategoryId,
        },
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Temple category not found',
        });
      }
    }

    const temple = await prisma.temple.create({
      data: {
        name: name.trim(),
        description: description || null,
        history: history || null,
        image: image || null,

        address: address || null,
        city: city || null,
        state: state || null,
        country: country || null,

        latitude:
          latitude !== undefined && latitude !== null && latitude !== ''
            ? Number(latitude)
            : null,

        longitude:
          longitude !== undefined && longitude !== null && longitude !== ''
            ? Number(longitude)
            : null,

        contactNumber: contactNumber || null,

        rating:
          rating !== undefined && rating !== null && rating !== ''
            ? Number(rating)
            : null,

        reviewCount:
          reviewCount !== undefined && reviewCount !== null && reviewCount !== ''
            ? Number(reviewCount)
            : 0,

        isPopular:
          isPopular !== undefined
            ? Boolean(isPopular)
            : false,

        categoryId:
          categoryId !== undefined && categoryId !== null && categoryId !== ''
            ? Number(categoryId)
            : null,

        displayOrder:
          displayOrder !== undefined && displayOrder !== null && displayOrder !== ''
            ? Number(displayOrder)
            : 0,
      },
      include: {
        category: true,
        timings: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Temple created successfully',
      data: temple,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/temples/:id
 * Update temple
 */
const updateTemple = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid temple ID',
      });
    }

    const existingTemple = await prisma.temple.findUnique({
      where: {
        id,
      },
    });

    if (!existingTemple) {
      return res.status(404).json({
        success: false,
        message: 'Temple not found',
      });
    }

    const {
      name,
      description,
      history,
      image,
      address,
      city,
      state,
      country,
      latitude,
      longitude,
      contactNumber,
      rating,
      reviewCount,
      isPopular,
      categoryId,
      displayOrder,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Temple name is required',
      });
    }

    // Validate category
    if (categoryId !== undefined && categoryId !== null && categoryId !== '') {
      const parsedCategoryId = Number(categoryId);

      if (Number.isNaN(parsedCategoryId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid category ID',
        });
      }

      const category = await prisma.templeCategory.findUnique({
        where: {
          id: parsedCategoryId,
        },
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Temple category not found',
        });
      }
    }

    const temple = await prisma.temple.update({
      where: {
        id,
      },
      data: {
        name: name.trim(),
        description: description || null,
        history: history || null,
        image: image || null,

        address: address || null,
        city: city || null,
        state: state || null,
        country: country || null,

        latitude:
          latitude !== undefined && latitude !== null && latitude !== ''
            ? Number(latitude)
            : null,

        longitude:
          longitude !== undefined && longitude !== null && longitude !== ''
            ? Number(longitude)
            : null,

        contactNumber: contactNumber || null,

        rating:
          rating !== undefined && rating !== null && rating !== ''
            ? Number(rating)
            : null,

        reviewCount:
          reviewCount !== undefined && reviewCount !== null && reviewCount !== ''
            ? Number(reviewCount)
            : 0,

        isPopular:
          isPopular !== undefined
            ? Boolean(isPopular)
            : existingTemple.isPopular,

        categoryId:
          categoryId !== undefined
            ? (
                categoryId === null || categoryId === ''
                  ? null
                  : Number(categoryId)
              )
            : existingTemple.categoryId,

        displayOrder:
          displayOrder !== undefined &&
          displayOrder !== null &&
          displayOrder !== ''
            ? Number(displayOrder)
            : existingTemple.displayOrder,
      },
      include: {
        category: true,
        timings: {
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple updated successfully',
      data: temple,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/temples/:id
 * Delete temple
 */
const deleteTemple = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid temple ID',
      });
    }

    const temple = await prisma.temple.findUnique({
      where: {
        id,
      },
    });

    if (!temple) {
      return res.status(404).json({
        success: false,
        message: 'Temple not found',
      });
    }

    await prisma.temple.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/temples/:id/status
 * Enable / disable temple
 */
const updateTempleStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid temple ID',
      });
    }

    const temple = await prisma.temple.findUnique({
      where: {
        id,
      },
    });

    if (!temple) {
      return res.status(404).json({
        success: false,
        message: 'Temple not found',
      });
    }

    const updatedTemple = await prisma.temple.update({
      where: {
        id,
      },
      data: {
        status: !temple.status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple status updated successfully',
      data: updatedTemple,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTemples,
  getTempleById,
  createTemple,
  updateTemple,
  deleteTemple,
  updateTempleStatus,
};