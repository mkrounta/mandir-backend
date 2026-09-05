const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Parse JSON array
 */
const parseJsonArray = (value, fieldName) => {
  if (value === undefined) return undefined;

  if (value === null || value === '') {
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

  const err = new Error(
    `${fieldName} must be an array`
  );
  err.statusCode = 400;
  throw err;
};


/**
 * Parse boolean
 */
const parseBoolean = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  if (
    value === true ||
    value === 'true' ||
    value === '1' ||
    value === 1
  ) {
    return true;
  }

  if (
    value === false ||
    value === 'false' ||
    value === '0' ||
    value === 0
  ) {
    return false;
  }

  return defaultValue;
};


/**
 * GET ALL YOGA CLASSES
 *
 * GET /api/admin/yoga/classes
 *
 * Query:
 * ?page=1
 * &limit=10
 * &search=hatha
 * &status=true
 * &level=Beginner
 * &location=Rishikesh
 * &teacherId=1
 */
const getYogaClasses = async (req, res, next) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    page = page < 1 ? 1 : page;
    limit = limit < 1 ? 10 : Math.min(limit, 100);

    const search = req.query.search?.trim() || '';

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

    const level = req.query.level?.trim() || '';
    const location = req.query.location?.trim() || '';

    let teacherId;

    if (
      req.query.teacherId !== undefined &&
      req.query.teacherId !== ''
    ) {
      teacherId = Number(req.query.teacherId);

      if (!Number.isInteger(teacherId) || teacherId <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid teacher ID',
        });
      }
    }

    const skip = (page - 1) * limit;

    const where = {
      ...(search
        ? {
            OR: [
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
            ],
          }
        : {}),

      ...(status !== undefined
        ? { status }
        : {}),

      ...(level
        ? {
            level: {
              contains: level,
              mode: 'insensitive',
            },
          }
        : {}),

      ...(location
        ? {
            location: {
              contains: location,
              mode: 'insensitive',
            },
          }
        : {}),

      ...(teacherId !== undefined
        ? { teacherId }
        : {}),
    };

    const [classes, total] = await Promise.all([
      prisma.yogaClass.findMany({
        where,

        include: {
          teacher: {
            select: {
              id: true,
              name: true,
              profileImage: true,
              specialization: true,
            },
          },

          schedules: {
            where: {
              status: true,
            },

            orderBy: {
              date: 'asc',
            },
          },
        },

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

      prisma.yogaClass.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Yoga classes fetched successfully',
      data: classes,

      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};


/**
 * GET SINGLE YOGA CLASS
 *
 * GET /api/admin/yoga/classes/:id
 */
const getYogaClassById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass = await prisma.yogaClass.findUnique({
      where: {
        id,
      },

      include: {
        teacher: true,

        schedules: {
          orderBy: [
            {
              date: 'asc',
            },
            {
              startTime: 'asc',
            },
          ],
        },
      },
    });

    if (!yogaClass) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Yoga class fetched successfully',
      data: yogaClass,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * CREATE YOGA CLASS
 *
 * POST /api/admin/yoga/classes
 */
const createYogaClass = async (req, res, next) => {
  try {
    const {
      title,
      shortDescription,
      description,
      image,
      duration,
      level,
      location,
      price,
      whatYouNeed,
      benefits,
      rating,
      reviewCount,
      teacherId,
      status,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Class title is required',
      });
    }

    if (
      price === undefined ||
      price === null ||
      price === ''
    ) {
      return res.status(400).json({
        success: false,
        message: 'Price is required',
      });
    }

    const parsedPrice = Number(price);

    if (
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid price',
      });
    }

    let parsedTeacherId = null;

    if (
      teacherId !== undefined &&
      teacherId !== null &&
      teacherId !== ''
    ) {
      parsedTeacherId = Number(teacherId);

      if (
        !Number.isInteger(parsedTeacherId) ||
        parsedTeacherId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid teacher ID',
        });
      }

      const teacher =
        await prisma.yogaTeacher.findUnique({
          where: {
            id: parsedTeacherId,
          },
        });

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Yoga teacher not found',
        });
      }
    }

    const parsedWhatYouNeed =
      parseJsonArray(
        whatYouNeed,
        'whatYouNeed'
      );

    const parsedBenefits =
      parseJsonArray(
        benefits,
        'benefits'
      );

    let parsedRating = null;

    if (
      rating !== undefined &&
      rating !== null &&
      rating !== ''
    ) {
      parsedRating = Number(rating);

      if (
        Number.isNaN(parsedRating) ||
        parsedRating < 0 ||
        parsedRating > 5
      ) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be between 0 and 5',
        });
      }
    }

    let parsedReviewCount = 0;

    if (
      reviewCount !== undefined &&
      reviewCount !== null &&
      reviewCount !== ''
    ) {
      parsedReviewCount = Number(reviewCount);

      if (
        !Number.isInteger(parsedReviewCount) ||
        parsedReviewCount < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid review count',
        });
      }
    }

    let parsedDisplayOrder = 0;

    if (
      displayOrder !== undefined &&
      displayOrder !== null &&
      displayOrder !== ''
    ) {
      parsedDisplayOrder = Number(displayOrder);

      if (
        !Number.isInteger(parsedDisplayOrder) ||
        parsedDisplayOrder < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }
    }

    const yogaClass = await prisma.yogaClass.create({
      data: {
        title: title.trim(),

        shortDescription:
          shortDescription?.trim() || null,

        description:
          description?.trim() || null,

        image:
          image?.trim() || null,

        duration:
          duration?.trim() || null,

        level:
          level?.trim() || null,

        location:
          location?.trim() || null,

        price: parsedPrice,

        whatYouNeed:
          parsedWhatYouNeed === undefined
            ? null
            : parsedWhatYouNeed,

        benefits:
          parsedBenefits === undefined
            ? null
            : parsedBenefits,

        rating: parsedRating,

        reviewCount: parsedReviewCount,

        teacherId: parsedTeacherId,

        status: parseBoolean(status, true),

        displayOrder: parsedDisplayOrder,
      },

      include: {
        teacher: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Yoga class created successfully',
      data: yogaClass,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * UPDATE YOGA CLASS
 *
 * PUT /api/admin/yoga/classes/:id
 */
const updateYogaClass = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const existingClass =
      await prisma.yogaClass.findUnique({
        where: {
          id,
        },
      });

    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class not found',
      });
    }

    const {
      title,
      shortDescription,
      description,
      image,
      duration,
      level,
      location,
      price,
      whatYouNeed,
      benefits,
      rating,
      reviewCount,
      teacherId,
      status,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Class title is required',
      });
    }

    const parsedPrice = Number(price);

    if (
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid price',
      });
    }

    let parsedTeacherId =
      existingClass.teacherId;

    if (teacherId !== undefined) {
      if (
        teacherId === null ||
        teacherId === ''
      ) {
        parsedTeacherId = null;
      } else {
        parsedTeacherId = Number(teacherId);

        if (
          !Number.isInteger(parsedTeacherId) ||
          parsedTeacherId <= 0
        ) {
          return res.status(400).json({
            success: false,
            message: 'Invalid teacher ID',
          });
        }

        const teacher =
          await prisma.yogaTeacher.findUnique({
            where: {
              id: parsedTeacherId,
            },
          });

        if (!teacher) {
          return res.status(404).json({
            success: false,
            message: 'Yoga teacher not found',
          });
        }
      }
    }

    let parsedWhatYouNeed =
      existingClass.whatYouNeed;

    if (whatYouNeed !== undefined) {
      parsedWhatYouNeed =
        parseJsonArray(
          whatYouNeed,
          'whatYouNeed'
        );
    }

    let parsedBenefits =
      existingClass.benefits;

    if (benefits !== undefined) {
      parsedBenefits =
        parseJsonArray(
          benefits,
          'benefits'
        );
    }

    let parsedRating =
      existingClass.rating;

    if (rating !== undefined) {
      if (
        rating === null ||
        rating === ''
      ) {
        parsedRating = null;
      } else {
        parsedRating = Number(rating);

        if (
          Number.isNaN(parsedRating) ||
          parsedRating < 0 ||
          parsedRating > 5
        ) {
          return res.status(400).json({
            success: false,
            message: 'Rating must be between 0 and 5',
          });
        }
      }
    }

    let parsedReviewCount =
      existingClass.reviewCount;

    if (reviewCount !== undefined) {
      parsedReviewCount = Number(reviewCount);

      if (
        !Number.isInteger(parsedReviewCount) ||
        parsedReviewCount < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid review count',
        });
      }
    }

    let parsedDisplayOrder =
      existingClass.displayOrder;

    if (displayOrder !== undefined) {
      parsedDisplayOrder = Number(displayOrder);

      if (
        !Number.isInteger(parsedDisplayOrder) ||
        parsedDisplayOrder < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }
    }

    const yogaClass =
      await prisma.yogaClass.update({
        where: {
          id,
        },

        data: {
          title: title.trim(),

          shortDescription:
            shortDescription !== undefined
              ? shortDescription?.trim() || null
              : existingClass.shortDescription,

          description:
            description !== undefined
              ? description?.trim() || null
              : existingClass.description,

          image:
            image !== undefined
              ? image?.trim() || null
              : existingClass.image,

          duration:
            duration !== undefined
              ? duration?.trim() || null
              : existingClass.duration,

          level:
            level !== undefined
              ? level?.trim() || null
              : existingClass.level,

          location:
            location !== undefined
              ? location?.trim() || null
              : existingClass.location,

          price: parsedPrice,

          whatYouNeed:
            parsedWhatYouNeed,

          benefits:
            parsedBenefits,

          rating:
            parsedRating,

          reviewCount:
            parsedReviewCount,

          teacherId:
            parsedTeacherId,

          status:
            status !== undefined
              ? parseBoolean(
                  status,
                  existingClass.status
                )
              : existingClass.status,

          displayOrder:
            parsedDisplayOrder,
        },

        include: {
          teacher: true,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga class updated successfully',
      data: yogaClass,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * UPDATE CLASS STATUS
 *
 * PATCH /api/admin/yoga/classes/:id/status
 */
const updateYogaClassStatus = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass =
      await prisma.yogaClass.findUnique({
        where: {
          id,
        },
      });

    if (!yogaClass) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class not found',
      });
    }

    const updatedClass =
      await prisma.yogaClass.update({
        where: {
          id,
        },

        data: {
          status: !yogaClass.status,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga class status updated successfully',
      data: updatedClass,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * DELETE YOGA CLASS
 *
 * DELETE /api/admin/yoga/classes/:id
 */
const deleteYogaClass = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass =
      await prisma.yogaClass.findUnique({
        where: {
          id,
        },
      });

    if (!yogaClass) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class not found',
      });
    }

    await prisma.yogaClass.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Yoga class deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getYogaClasses,
  getYogaClassById,
  createYogaClass,
  updateYogaClass,
  updateYogaClassStatus,
  deleteYogaClass,
};