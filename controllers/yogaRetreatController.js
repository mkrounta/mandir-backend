const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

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
 * Parse non-negative integer
 */
const parseInteger = (value, fieldName, defaultValue = 0) => {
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

/**
 * Parse Decimal safely
 *
 * Prisma Decimal fields can receive a number/string.
 */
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

/**
 * Normalize JSON array
 */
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

/**
 * Normalize all retreat JSON fields
 */
const normalizeRetreatJsonFields = (body) => {
  return {
    gallery: normalizeJsonArray(
      body.gallery,
      'Gallery'
    ),

    meals: normalizeJsonArray(
      body.meals,
      'Meals'
    ),

    sessions: normalizeJsonArray(
      body.sessions,
      'Sessions'
    ),

    meditation: normalizeJsonArray(
      body.meditation,
      'Meditation'
    ),

    activities: normalizeJsonArray(
      body.activities,
      'Activities'
    ),

    amenities: normalizeJsonArray(
      body.amenities,
      'Amenities'
    ),

    includes: normalizeJsonArray(
      body.includes,
      'Includes'
    ),
  };
};


/**
 * =========================================================
 * GET ALL RETREATS
 * =========================================================
 *
 * GET /api/admin/yoga/retreats
 *
 * Query:
 * ?page=1
 * &limit=10
 * &search=rishikesh
 * &status=true
 * &location=Rishikesh
 * &destinationType=Mountain
 */
const getYogaRetreats = async (
  req,
  res,
  next
) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    if (!Number.isInteger(page) || page < 1) {
      page = 1;
    }

    if (!Number.isInteger(limit) || limit < 1) {
      limit = 10;
    }

    limit = Math.min(limit, 100);

    const search =
      req.query.search?.trim() || '';

    const location =
      req.query.location?.trim() || '';

    const destinationType =
      req.query.destinationType?.trim() || '';

    let status;

    if (req.query.status !== undefined) {
      if (
        req.query.status === 'true' ||
        req.query.status === '1'
      ) {
        status = true;
      } else if (
        req.query.status === 'false' ||
        req.query.status === '0'
      ) {
        status = false;
      }
    }

    const where = {};

    /**
     * STATUS
     */
    if (status !== undefined) {
      where.status = status;
    }

    /**
     * LOCATION
     */
    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }

    /**
     * DESTINATION TYPE
     */
    if (destinationType) {
      where.destinationType = {
        contains: destinationType,
        mode: 'insensitive',
      };
    }

    /**
     * SEARCH
     */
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
          location: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          destinationType: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const skip = (page - 1) * limit;

    const [
      retreats,
      total
    ] = await Promise.all([
      prisma.yogaRetreat.findMany({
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

      prisma.yogaRetreat.count({
        where,
      }),
    ]);

    const totalPages =
      Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message:
        'Yoga retreats fetched successfully',

      data: retreats,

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


/**
 * =========================================================
 * GET SINGLE RETREAT
 * =========================================================
 *
 * GET /api/admin/yoga/retreats/:id
 */
const getYogaRetreatById = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid retreat ID',
      });
    }

    const retreat =
      await prisma.yogaRetreat.findUnique({
        where: {
          id,
        },
      });

    if (!retreat) {
      return res.status(404).json({
        success: false,
        message: 'Yoga retreat not found',
      });
    }

    res.status(200).json({
      success: true,
      message:
        'Yoga retreat fetched successfully',
      data: retreat,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * CREATE RETREAT
 * =========================================================
 *
 * POST /api/admin/yoga/retreats
 */
const createYogaRetreat = async (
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
      location,
      destinationType,
      days,
      nights,
      price,
      rating,
      reviewCount,
      status,
      displayOrder,
    } = req.body;

    /**
     * TITLE
     */
    if (
      !title ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Retreat title is required',
      });
    }

    /**
     * PRICE
     */
    let parsedPrice;

    try {
      parsedPrice = parseDecimal(
        price,
        'Retreat price',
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

    /**
     * DAYS
     */
    let parsedDays;

    try {
      parsedDays = parseInteger(
        days,
        'Days',
        null
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    /**
     * NIGHTS
     */
    let parsedNights;

    try {
      parsedNights = parseInteger(
        nights,
        'Nights',
        null
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    /**
     * RATING
     */
    let parsedRating = null;

    if (
      rating !== undefined &&
      rating !== null &&
      rating !== ''
    ) {
      try {
        parsedRating = parseDecimal(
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

    /**
     * REVIEW COUNT
     */
    let parsedReviewCount = 0;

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

    /**
     * DISPLAY ORDER
     */
    let parsedDisplayOrder = 0;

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

    /**
     * JSON FIELDS
     */
    let jsonFields;

    try {
      jsonFields =
        normalizeRetreatJsonFields(
          req.body
        );
    } catch (error) {
      return res.status(
        error.statusCode || 400
      ).json({
        success: false,
        message: error.message,
      });
    }

    /**
     * CREATE
     */
    const retreat =
      await prisma.yogaRetreat.create({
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

          gallery:
            jsonFields.gallery,

          location:
            location &&
            location.trim()
              ? location.trim()
              : null,

          destinationType:
            destinationType &&
            destinationType.trim()
              ? destinationType.trim()
              : null,

          days: parsedDays,

          nights: parsedNights,

          price: parsedPrice,

          rating: parsedRating,

          reviewCount:
            parsedReviewCount,

          meals:
            jsonFields.meals,

          sessions:
            jsonFields.sessions,

          meditation:
            jsonFields.meditation,

          activities:
            jsonFields.activities,

          amenities:
            jsonFields.amenities,

          includes:
            jsonFields.includes,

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
        'Yoga retreat created successfully',
      data: retreat,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * UPDATE RETREAT
 * =========================================================
 *
 * PUT /api/admin/yoga/retreats/:id
 */
const updateYogaRetreat = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid retreat ID',
      });
    }

    /**
     * EXISTING RETREAT
     */
    const existingRetreat =
      await prisma.yogaRetreat.findUnique({
        where: {
          id,
        },
      });

    if (!existingRetreat) {
      return res.status(404).json({
        success: false,
        message: 'Yoga retreat not found',
      });
    }

    const {
      title,
      shortDescription,
      description,
      image,
      location,
      destinationType,
      days,
      nights,
      price,
      rating,
      reviewCount,
      status,
      displayOrder,
    } = req.body;

    /**
     * TITLE
     */
    if (
      title === undefined ||
      !title ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Retreat title is required',
      });
    }

    /**
     * PRICE
     *
     * Required in schema, so retain
     * existing price if omitted.
     */
    let parsedPrice =
      existingRetreat.price;

    if (price !== undefined) {
      try {
        parsedPrice = parseDecimal(
          price,
          'Retreat price',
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

    /**
     * DAYS
     */
    let parsedDays =
      existingRetreat.days;

    if (days !== undefined) {
      try {
        parsedDays = parseInteger(
          days,
          'Days',
          null
        );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    /**
     * NIGHTS
     */
    let parsedNights =
      existingRetreat.nights;

    if (nights !== undefined) {
      try {
        parsedNights = parseInteger(
          nights,
          'Nights',
          null
        );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }

    /**
     * RATING
     */
    let parsedRating =
      existingRetreat.rating;

    if (rating !== undefined) {
      if (
        rating === null ||
        rating === ''
      ) {
        parsedRating = null;
      } else {
        try {
          parsedRating = parseDecimal(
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

    /**
     * REVIEW COUNT
     */
    let parsedReviewCount =
      existingRetreat.reviewCount;

    if (reviewCount !== undefined) {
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

    /**
     * DISPLAY ORDER
     */
    let parsedDisplayOrder =
      existingRetreat.displayOrder;

    if (displayOrder !== undefined) {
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

    /**
     * JSON FIELDS
     */
    let gallery =
      existingRetreat.gallery;

    let meals =
      existingRetreat.meals;

    let sessions =
      existingRetreat.sessions;

    let meditation =
      existingRetreat.meditation;

    let activities =
      existingRetreat.activities;

    let amenities =
      existingRetreat.amenities;

    let includes =
      existingRetreat.includes;

    try {
      if (req.body.gallery !== undefined) {
        gallery = normalizeJsonArray(
          req.body.gallery,
          'Gallery'
        );
      }

      if (req.body.meals !== undefined) {
        meals = normalizeJsonArray(
          req.body.meals,
          'Meals'
        );
      }

      if (req.body.sessions !== undefined) {
        sessions = normalizeJsonArray(
          req.body.sessions,
          'Sessions'
        );
      }

      if (req.body.meditation !== undefined) {
        meditation = normalizeJsonArray(
          req.body.meditation,
          'Meditation'
        );
      }

      if (req.body.activities !== undefined) {
        activities = normalizeJsonArray(
          req.body.activities,
          'Activities'
        );
      }

      if (req.body.amenities !== undefined) {
        amenities = normalizeJsonArray(
          req.body.amenities,
          'Amenities'
        );
      }

      if (req.body.includes !== undefined) {
        includes = normalizeJsonArray(
          req.body.includes,
          'Includes'
        );
      }
    } catch (error) {
      return res.status(
        error.statusCode || 400
      ).json({
        success: false,
        message: error.message,
      });
    }

    /**
     * UPDATE
     */
    const retreat =
      await prisma.yogaRetreat.update({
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
              : existingRetreat.shortDescription,

          description:
            description !== undefined
              ? (
                  description &&
                  description.trim()
                    ? description.trim()
                    : null
                )
              : existingRetreat.description,

          image:
            image !== undefined
              ? (
                  image &&
                  image.trim()
                    ? image.trim()
                    : null
                )
              : existingRetreat.image,

          gallery,

          location:
            location !== undefined
              ? (
                  location &&
                  location.trim()
                    ? location.trim()
                    : null
                )
              : existingRetreat.location,

          destinationType:
            destinationType !== undefined
              ? (
                  destinationType &&
                  destinationType.trim()
                    ? destinationType.trim()
                    : null
                )
              : existingRetreat.destinationType,

          days: parsedDays,

          nights: parsedNights,

          price: parsedPrice,

          rating: parsedRating,

          reviewCount:
            parsedReviewCount,

          meals,

          sessions,

          meditation,

          activities,

          amenities,

          includes,

          status:
            status !== undefined
              ? parseBoolean(
                  status,
                  existingRetreat.status
                )
              : existingRetreat.status,

          displayOrder:
            parsedDisplayOrder,
        },
      });

    res.status(200).json({
      success: true,
      message:
        'Yoga retreat updated successfully',
      data: retreat,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * TOGGLE STATUS
 * =========================================================
 *
 * PATCH /api/admin/yoga/retreats/:id/status
 */
const updateYogaRetreatStatus = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid retreat ID',
      });
    }

    const existingRetreat =
      await prisma.yogaRetreat.findUnique({
        where: {
          id,
        },
      });

    if (!existingRetreat) {
      return res.status(404).json({
        success: false,
        message: 'Yoga retreat not found',
      });
    }

    const retreat =
      await prisma.yogaRetreat.update({
        where: {
          id,
        },

        data: {
          status:
            !existingRetreat.status,
        },
      });

    res.status(200).json({
      success: true,
      message:
        'Yoga retreat status updated successfully',
      data: retreat,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * DELETE RETREAT
 * =========================================================
 *
 * DELETE /api/admin/yoga/retreats/:id
 */
const deleteYogaRetreat = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid retreat ID',
      });
    }

    const retreat =
      await prisma.yogaRetreat.findUnique({
        where: {
          id,
        },
      });

    if (!retreat) {
      return res.status(404).json({
        success: false,
        message: 'Yoga retreat not found',
      });
    }

    await prisma.yogaRetreat.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message:
        'Yoga retreat deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getYogaRetreats,
  getYogaRetreatById,
  createYogaRetreat,
  updateYogaRetreat,
  updateYogaRetreatStatus,
  deleteYogaRetreat,
};