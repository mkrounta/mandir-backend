const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Normalize JSON fields
 *
 * Accepts:
 * - Array
 * - JSON string containing an array
 * - null / undefined
 */
const normalizeJsonArray = (value, fieldName) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);

      if (!Array.isArray(parsed)) {
        throw new Error(`${fieldName} must be an array`);
      }

      return parsed;
    } catch (error) {
      throw new Error(`${fieldName} must be a valid JSON array`);
    }
  }

  throw new Error(`${fieldName} must be an array`);
};

/**
 * Parse boolean safely
 */
const parseBoolean = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  if (value === 'true' || value === '1') {
    return true;
  }

  if (value === 'false' || value === '0') {
    return false;
  }

  return defaultValue;
};

/**
 * GET /api/pujas
 *
 * Get pujas
 *
 * Public:
 *   /api/pujas
 *
 * Admin:
 *   /api/pujas?status=all
 *   /api/pujas?status=true
 *   /api/pujas?status=false
 */
const getPujas = async (req, res, next) => {
  try {
    const {
      search,
      status,
    } = req.query;

    const where = {};

    // -----------------------------
    // STATUS
    // -----------------------------

    if (status === 'all') {
      // Return active + inactive.
      // Useful for Admin.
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
          title: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          shortDescription: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
        {
          location: {
            contains: searchTerm,
            mode: 'insensitive',
          },
        },
      ];
    }

    // -----------------------------
    // GET PUJAS
    // -----------------------------

    const pujas = await prisma.puja.findMany({
      where,
      orderBy: [
        {
          displayOrder: 'asc',
        },
        {
          createdAt: 'desc',
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: 'Pujas fetched successfully',
      data: pujas,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/pujas/:id
 *
 * Get single Puja detail
 */
const getPujaById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid puja ID',
      });
    }

    const puja = await prisma.puja.findUnique({
      where: {
        id,
      },
    });

    if (!puja) {
      return res.status(404).json({
        success: false,
        message: 'Puja not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Puja fetched successfully',
      data: puja,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/pujas
 *
 * Create a new Puja
 */
const createPuja = async (req, res, next) => {
  try {
    const {
      title,
      shortDescription,
      description,
      image,
      duration,
      location,
      price,
      benefits,
      includes,
      status,
      displayOrder,
    } = req.body;

    // -----------------------------
    // TITLE
    // -----------------------------

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Puja title is required',
      });
    }

    // -----------------------------
    // PRICE
    // -----------------------------

    if (
      price === undefined ||
      price === null ||
      price === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Puja price is required',
      });
    }

    const parsedPrice = Number(price);

    if (
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid puja price',
      });
    }

    // -----------------------------
    // BENEFITS
    // -----------------------------

    let normalizedBenefits;

    try {
      normalizedBenefits = normalizeJsonArray(
        benefits,
        'Benefits'
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // -----------------------------
    // INCLUDES
    // -----------------------------

    let normalizedIncludes;

    try {
      normalizedIncludes = normalizeJsonArray(
        includes,
        'Includes'
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    // -----------------------------
    // DISPLAY ORDER
    // -----------------------------

    let parsedDisplayOrder = 0;

    if (
      displayOrder !== undefined &&
      displayOrder !== null &&
      displayOrder !== ''
    ) {
      parsedDisplayOrder = Number(displayOrder);

      if (
        Number.isNaN(parsedDisplayOrder) ||
        parsedDisplayOrder < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }
    }

    // -----------------------------
    // STATUS
    // -----------------------------

    const parsedStatus = parseBoolean(status, true);

    // -----------------------------
    // CREATE
    // -----------------------------

    const puja = await prisma.puja.create({
      data: {
        title: title.trim(),

        shortDescription:
          shortDescription &&
          shortDescription.trim()
            ? shortDescription.trim()
            : null,

        description:
          description &&
          description.trim()
            ? description.trim()
            : null,

        image:
          image &&
          image.trim()
            ? image.trim()
            : null,

        duration:
          duration &&
          duration.trim()
            ? duration.trim()
            : null,

        location:
          location &&
          location.trim()
            ? location.trim()
            : null,

        price: parsedPrice,

        benefits: normalizedBenefits,

        includes: normalizedIncludes,

        status: parsedStatus,

        displayOrder: parsedDisplayOrder,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Puja created successfully',
      data: puja,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/pujas/:id
 *
 * Update Puja
 */
const updatePuja = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid puja ID',
      });
    }

    // -----------------------------
    // EXISTING PUJA
    // -----------------------------

    const existingPuja = await prisma.puja.findUnique({
      where: {
        id,
      },
    });

    if (!existingPuja) {
      return res.status(404).json({
        success: false,
        message: 'Puja not found',
      });
    }

    const {
      title,
      shortDescription,
      description,
      image,
      duration,
      location,
      price,
      benefits,
      includes,
      status,
      displayOrder,
    } = req.body;

    // -----------------------------
    // TITLE
    // -----------------------------

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Puja title is required',
      });
    }

    // -----------------------------
    // PRICE
    // -----------------------------

    let parsedPrice = existingPuja.price;

    if (
      price !== undefined &&
      price !== null &&
      price !== ''
    ) {
      parsedPrice = Number(price);

      if (
        Number.isNaN(parsedPrice) ||
        parsedPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid puja price',
        });
      }
    }

    // -----------------------------
    // BENEFITS
    // -----------------------------

    let normalizedBenefits =
      existingPuja.benefits;

    if (benefits !== undefined) {
      try {
        normalizedBenefits = normalizeJsonArray(
          benefits,
          'Benefits'
        );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    // -----------------------------
    // INCLUDES
    // -----------------------------

    let normalizedIncludes =
      existingPuja.includes;

    if (includes !== undefined) {
      try {
        normalizedIncludes = normalizeJsonArray(
          includes,
          'Includes'
        );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    // -----------------------------
    // DISPLAY ORDER
    // -----------------------------

    let parsedDisplayOrder =
      existingPuja.displayOrder;

    if (
      displayOrder !== undefined &&
      displayOrder !== null &&
      displayOrder !== ''
    ) {
      parsedDisplayOrder = Number(displayOrder);

      if (
        Number.isNaN(parsedDisplayOrder) ||
        parsedDisplayOrder < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }
    }

    // -----------------------------
    // STATUS
    // -----------------------------

    const parsedStatus =
      status !== undefined
        ? parseBoolean(status, existingPuja.status)
        : existingPuja.status;

    // -----------------------------
    // UPDATE
    // -----------------------------

    const puja = await prisma.puja.update({
      where: {
        id,
      },

      data: {
        title: title.trim(),

        shortDescription:
          shortDescription !== undefined
            ? (
                shortDescription &&
                shortDescription.trim()
                  ? shortDescription.trim()
                  : null
              )
            : existingPuja.shortDescription,

        description:
          description !== undefined
            ? (
                description &&
                description.trim()
                  ? description.trim()
                  : null
              )
            : existingPuja.description,

        image:
          image !== undefined
            ? (
                image &&
                image.trim()
                  ? image.trim()
                  : null
              )
            : existingPuja.image,

        duration:
          duration !== undefined
            ? (
                duration &&
                duration.trim()
                  ? duration.trim()
                  : null
              )
            : existingPuja.duration,

        location:
          location !== undefined
            ? (
                location &&
                location.trim()
                  ? location.trim()
                  : null
              )
            : existingPuja.location,

        price: parsedPrice,

        benefits: normalizedBenefits,

        includes: normalizedIncludes,

        status: parsedStatus,

        displayOrder: parsedDisplayOrder,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Puja updated successfully',
      data: puja,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/pujas/:id
 *
 * Delete Puja
 */
const deletePuja = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid puja ID',
      });
    }

    const puja = await prisma.puja.findUnique({
      where: {
        id,
      },
    });

    if (!puja) {
      return res.status(404).json({
        success: false,
        message: 'Puja not found',
      });
    }

    // ------------------------------------------------
    // PujaBooking has onDelete: Restrict
    // Therefore deleting a Puja with bookings will fail.
    // ------------------------------------------------

    await prisma.puja.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Puja deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/pujas/:id/status
 *
 * Enable / disable Puja
 */
const updatePujaStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid puja ID',
      });
    }

    const puja = await prisma.puja.findUnique({
      where: {
        id,
      },
    });

    if (!puja) {
      return res.status(404).json({
        success: false,
        message: 'Puja not found',
      });
    }

    const updatedPuja = await prisma.puja.update({
      where: {
        id,
      },

      data: {
        status: !puja.status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Puja status updated successfully',
      data: updatedPuja,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPujas,
  getPujaById,
  createPuja,
  updatePuja,
  deletePuja,
  updatePujaStatus,
};