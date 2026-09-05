const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


// =====================================================
// HELPERS
// =====================================================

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


const parseInteger = (
  value,
  fieldName,
  defaultValue = 0
) => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 0) {
    const error = new Error(
      `${fieldName} must be a valid non-negative integer`
    );

    error.statusCode = 400;
    throw error;
  }

  return parsed;
};


const parseDecimal = (
  value,
  fieldName,
  required = false
) => {
  if (
    value === undefined ||
    value === null ||
    value === ''
  ) {
    if (required) {
      const error = new Error(
        `${fieldName} is required`
      );

      error.statusCode = 400;
      throw error;
    }

    return null;
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 0) {
    const error = new Error(
      `Invalid ${fieldName}`
    );

    error.statusCode = 400;
    throw error;
  }

  return parsed;
};


const normalizeJsonArray = (
  value,
  fieldName
) => {
  if (
    value === undefined ||
    value === null ||
    value === ''
  ) {
    return null;
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);

      if (!Array.isArray(parsed)) {
        throw new Error();
      }

      return parsed;
    } catch (error) {
      const err = new Error(
        `${fieldName} must be a valid JSON array`
      );

      err.statusCode = 400;
      throw err;
    }
  }

  const error = new Error(
    `${fieldName} must be an array`
  );

  error.statusCode = 400;
  throw error;
};


// =====================================================
// GET ALL PROGRAMS
// =====================================================
//
// GET /api/admin/yoga/programs
//
// Query:
// ?page=1
// &limit=10
// &search=beginner
// &status=true
// =====================================================

const getYogaPrograms = async (
  req,
  res,
  next
) => {
  try {
    let page =
      Number(req.query.page) || 1;

    let limit =
      Number(req.query.limit) || 10;

    if (
      !Number.isInteger(page) ||
      page < 1
    ) {
      page = 1;
    }

    if (
      !Number.isInteger(limit) ||
      limit < 1
    ) {
      limit = 10;
    }

    // Prevent unnecessarily large queries
    limit = Math.min(limit, 100);


    const search =
      req.query.search?.trim() || '';


    const where = {};


    // =================================================
    // STATUS
    // =================================================

    if (
      req.query.status !== undefined
    ) {
      if (
        req.query.status === 'true' ||
        req.query.status === '1'
      ) {
        where.status = true;
      } else if (
        req.query.status === 'false' ||
        req.query.status === '0'
      ) {
        where.status = false;
      }
    }


    // =================================================
    // SEARCH
    // =================================================

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          shortDescription: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          duration: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }


    const skip =
      (page - 1) * limit;


    const [
      programs,
      total,
    ] = await Promise.all([
      prisma.yogaProgram.findMany({
        where,

        orderBy: [
          {
            displayOrder: 'asc',
          },
          {
            createdAt: 'desc',
          },
        ],

        skip,
        take: limit,
      }),

      prisma.yogaProgram.count({
        where,
      }),
    ]);


    const totalPages =
      Math.ceil(total / limit);


    res.status(200).json({
      success: true,

      message:
        'Yoga programs fetched successfully',

      data: programs,

      pagination: {
        page,
        limit,
        total,
        totalPages,

        hasNextPage:
          page < totalPages,

        hasPreviousPage:
          page > 1,
      },
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// GET SINGLE PROGRAM
// =====================================================
//
// GET /api/admin/yoga/programs/:id
// =====================================================

const getYogaProgramById = async (
  req,
  res,
  next
) => {
  try {
    const id =
      Number(req.params.id);


    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid program ID',
      });
    }


    const program =
      await prisma.yogaProgram.findUnique({
        where: {
          id,
        },
      });


    if (!program) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga program not found',
      });
    }


    res.status(200).json({
      success: true,

      message:
        'Yoga program fetched successfully',

      data: program,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// CREATE PROGRAM
// =====================================================
//
// POST /api/admin/yoga/programs
// =====================================================

const createYogaProgram = async (
  req,
  res,
  next
) => {
  try {
    const {
      title,
      shortDescription,
      description,
      image,
      duration,
      price,
      rating,
      reviewCount,
      includes,
      status,
      displayOrder,
    } = req.body;


    // =================================================
    // TITLE
    // =================================================

    if (
      !title ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Program title is required',
      });
    }


    // =================================================
    // PRICE
    // =================================================

    let parsedPrice;

    try {
      parsedPrice =
        parseDecimal(
          price,
          'Program price',
          true
        );
    } catch (error) {
      return res.status(
        error.statusCode || 400
      ).json({
        success: false,
        message: error.message,
      });
    }


    // =================================================
    // RATING
    // =================================================

    let parsedRating = null;

    if (
      rating !== undefined &&
      rating !== null &&
      rating !== ''
    ) {
      try {
        parsedRating =
          parseDecimal(
            rating,
            'Rating'
          );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }


      if (
        parsedRating < 0 ||
        parsedRating > 5
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Rating must be between 0 and 5',
        });
      }
    }


    // =================================================
    // REVIEW COUNT
    // =================================================

    let parsedReviewCount;

    try {
      parsedReviewCount =
        parseInteger(
          reviewCount,
          'Review count',
          0
        );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }


    // =================================================
    // DISPLAY ORDER
    // =================================================

    let parsedDisplayOrder;

    try {
      parsedDisplayOrder =
        parseInteger(
          displayOrder,
          'Display order',
          0
        );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }


    // =================================================
    // INCLUDES
    // =================================================

    let normalizedIncludes = null;

    try {
      normalizedIncludes =
        normalizeJsonArray(
          includes,
          'Includes'
        );
    } catch (error) {
      return res.status(
        error.statusCode || 400
      ).json({
        success: false,
        message: error.message,
      });
    }


    // =================================================
    // CREATE
    // =================================================

    const program =
      await prisma.yogaProgram.create({
        data: {
          title:
            title.trim(),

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

          price:
            parsedPrice,

          rating:
            parsedRating,

          reviewCount:
            parsedReviewCount,

          includes:
            normalizedIncludes,

          status:
            parseBoolean(
              status,
              true
            ),

          displayOrder:
            parsedDisplayOrder,
        },
      });


    res.status(201).json({
      success: true,

      message:
        'Yoga program created successfully',

      data: program,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// UPDATE PROGRAM
// =====================================================
//
// PUT /api/admin/yoga/programs/:id
// =====================================================

const updateYogaProgram = async (
  req,
  res,
  next
) => {
  try {
    const id =
      Number(req.params.id);


    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid program ID',
      });
    }


    // =================================================
    // EXISTING PROGRAM
    // =================================================

    const existingProgram =
      await prisma.yogaProgram.findUnique({
        where: {
          id,
        },
      });


    if (!existingProgram) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga program not found',
      });
    }


    const {
      title,
      shortDescription,
      description,
      image,
      duration,
      price,
      rating,
      reviewCount,
      includes,
      status,
      displayOrder,
    } = req.body;


    // =================================================
    // TITLE
    // =================================================

    if (
      title === undefined ||
      !title ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Program title is required',
      });
    }


    // =================================================
    // PRICE
    // =================================================

    let parsedPrice =
      existingProgram.price;

    if (price !== undefined) {
      try {
        parsedPrice =
          parseDecimal(
            price,
            'Program price',
            true
          );
      } catch (error) {
        return res.status(
          error.statusCode || 400
        ).json({
          success: false,
          message: error.message,
        });
      }
    }


    // =================================================
    // RATING
    // =================================================

    let parsedRating =
      existingProgram.rating;

    if (rating !== undefined) {
      if (
        rating === null ||
        rating === ''
      ) {
        parsedRating = null;
      } else {
        try {
          parsedRating =
            parseDecimal(
              rating,
              'Rating'
            );
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: error.message,
          });
        }


        if (
          parsedRating < 0 ||
          parsedRating > 5
        ) {
          return res.status(400).json({
            success: false,
            message:
              'Rating must be between 0 and 5',
          });
        }
      }
    }


    // =================================================
    // REVIEW COUNT
    // =================================================

    let parsedReviewCount =
      existingProgram.reviewCount;

    if (
      reviewCount !== undefined
    ) {
      try {
        parsedReviewCount =
          parseInteger(
            reviewCount,
            'Review count',
            0
          );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }


    // =================================================
    // DISPLAY ORDER
    // =================================================

    let parsedDisplayOrder =
      existingProgram.displayOrder;

    if (
      displayOrder !== undefined
    ) {
      try {
        parsedDisplayOrder =
          parseInteger(
            displayOrder,
            'Display order',
            0
          );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }


    // =================================================
    // INCLUDES
    // =================================================

    let normalizedIncludes =
      existingProgram.includes;

    if (
      includes !== undefined
    ) {
      try {
        normalizedIncludes =
          normalizeJsonArray(
            includes,
            'Includes'
          );
      } catch (error) {
        return res.status(
          error.statusCode || 400
        ).json({
          success: false,
          message: error.message,
        });
      }
    }


    // =================================================
    // UPDATE
    // =================================================

    const program =
      await prisma.yogaProgram.update({
        where: {
          id,
        },

        data: {
          title:
            title.trim(),

          shortDescription:
            shortDescription !== undefined
              ? (
                  shortDescription &&
                  shortDescription.trim()
                    ? shortDescription.trim()
                    : null
                )
              : existingProgram.shortDescription,

          description:
            description !== undefined
              ? (
                  description &&
                  description.trim()
                    ? description.trim()
                    : null
                )
              : existingProgram.description,

          image:
            image !== undefined
              ? (
                  image &&
                  image.trim()
                    ? image.trim()
                    : null
                )
              : existingProgram.image,

          duration:
            duration !== undefined
              ? (
                  duration !== null &&
                  duration !== ''
                    ? String(duration)
                    : null
                )
              : existingProgram.duration,

          price:
            parsedPrice,

          rating:
            parsedRating,

          reviewCount:
            parsedReviewCount,

          includes:
            normalizedIncludes,

          status:
            status !== undefined
              ? parseBoolean(
                  status,
                  existingProgram.status
                )
              : existingProgram.status,

          displayOrder:
            parsedDisplayOrder,
        },
      });


    res.status(200).json({
      success: true,

      message:
        'Yoga program updated successfully',

      data: program,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// TOGGLE STATUS
// =====================================================
//
// PATCH /api/admin/yoga/programs/:id/status
// =====================================================

const updateYogaProgramStatus = async (
  req,
  res,
  next
) => {
  try {
    const id =
      Number(req.params.id);


    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid program ID',
      });
    }


    const existingProgram =
      await prisma.yogaProgram.findUnique({
        where: {
          id,
        },
      });


    if (!existingProgram) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga program not found',
      });
    }


    const program =
      await prisma.yogaProgram.update({
        where: {
          id,
        },

        data: {
          status:
            !existingProgram.status,
        },
      });


    res.status(200).json({
      success: true,

      message:
        'Yoga program status updated successfully',

      data: program,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// DELETE PROGRAM
// =====================================================
//
// DELETE /api/admin/yoga/programs/:id
// =====================================================

const deleteYogaProgram = async (
  req,
  res,
  next
) => {
  try {
    const id =
      Number(req.params.id);


    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid program ID',
      });
    }


    const existingProgram =
      await prisma.yogaProgram.findUnique({
        where: {
          id,
        },
      });


    if (!existingProgram) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga program not found',
      });
    }


    await prisma.yogaProgram.delete({
      where: {
        id,
      },
    });


    res.status(200).json({
      success: true,

      message:
        'Yoga program deleted successfully',
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  getYogaPrograms,
  getYogaProgramById,
  createYogaProgram,
  updateYogaProgram,
  updateYogaProgramStatus,
  deleteYogaProgram,
};