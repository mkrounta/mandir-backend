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
  defaultValue = null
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
  defaultValue = null
) => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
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
// GET ALL WORKSHOPS
// =====================================================
//
// GET /api/admin/yoga/workshops
//
// Query:
// ?page=1
// &limit=10
// &search=yoga
// &status=true
// &location=Rishikesh
// &mode=Online
// &level=Beginner
// &teacherId=1
// &date=2026-09-10
// =====================================================

const getYogaWorkshops = async (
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

    const mode =
      req.query.mode?.trim() || '';

    const level =
      req.query.level?.trim() || '';

    const date =
      req.query.date?.trim() || '';

    const where = {};


    // STATUS

    if (req.query.status !== undefined) {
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


    // SEARCH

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
      ];
    }


    // LOCATION

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }


    // MODE

    if (mode) {
      where.mode = {
        contains: mode,
        mode: 'insensitive',
      };
    }


    // LEVEL

    if (level) {
      where.level = {
        contains: level,
        mode: 'insensitive',
      };
    }


    // TEACHER

    if (req.query.teacherId) {
      const teacherId =
        Number(req.query.teacherId);

      if (
        !Number.isInteger(teacherId) ||
        teacherId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid teacher ID',
        });
      }

      where.teacherId = teacherId;
    }


    // DATE

    if (date) {
      const startDate =
        new Date(`${date}T00:00:00.000Z`);

      const endDate =
        new Date(`${date}T23:59:59.999Z`);

      if (
        Number.isNaN(startDate.getTime())
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date',
        });
      }

      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }


    const skip =
      (page - 1) * limit;


    const [
      workshops,
      total,
    ] = await Promise.all([
      prisma.yogaWorkshop.findMany({
        where,

        include: {
          teacher: true,
        },

        orderBy: [
          {
            date: 'asc',
          },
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

      prisma.yogaWorkshop.count({
        where,
      }),
    ]);


    const totalPages =
      Math.ceil(total / limit);


    res.status(200).json({
      success: true,
      message:
        'Yoga workshops fetched successfully',

      data: workshops,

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
// GET SINGLE WORKSHOP
// =====================================================
//
// GET /api/admin/yoga/workshops/:id
// =====================================================

const getYogaWorkshopById = async (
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
        message: 'Invalid workshop ID',
      });
    }


    const workshop =
      await prisma.yogaWorkshop.findUnique({
        where: {
          id,
        },

        include: {
          teacher: true,
        },
      });


    if (!workshop) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga workshop not found',
      });
    }


    res.status(200).json({
      success: true,
      message:
        'Yoga workshop fetched successfully',
      data: workshop,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// CREATE WORKSHOP
// =====================================================
//
// POST /api/admin/yoga/workshops
// =====================================================

const createYogaWorkshop = async (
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
      date,
      startTime,
      endTime,
      duration,
      level,
      location,
      mode,
      price,
      whatYouLearn,
      benefits,
      rating,
      reviewCount,
      teacherId,
      status,
      displayOrder,
    } = req.body;


    // TITLE

    if (
      !title ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Workshop title is required',
      });
    }


    // TEACHER

    let parsedTeacherId = null;

    if (
      teacherId !== undefined &&
      teacherId !== null &&
      teacherId !== ''
    ) {
      parsedTeacherId =
        Number(teacherId);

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
          message:
            'Yoga teacher not found',
        });
      }
    }


    // PRICE

    let parsedPrice;

    try {
      parsedPrice =
        parseDecimal(
          price,
          'Workshop price',
          0
        );
    } catch (error) {
      return res.status(
        error.statusCode || 400
      ).json({
        success: false,
        message: error.message,
      });
    }


    // RATING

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


    // REVIEW COUNT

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


    // DISPLAY ORDER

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


    // JSON FIELDS

    let normalizedWhatYouLearn = null;
    let normalizedBenefits = null;

    try {
      normalizedWhatYouLearn =
        normalizeJsonArray(
          whatYouLearn,
          'What You Learn'
        );

      normalizedBenefits =
        normalizeJsonArray(
          benefits,
          'Benefits'
        );
    } catch (error) {
      return res.status(
        error.statusCode || 400
      ).json({
        success: false,
        message: error.message,
      });
    }


    // CREATE

    const workshop =
      await prisma.yogaWorkshop.create({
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

          date:
            date
              ? new Date(date)
              : null,

          startTime:
            startTime &&
            startTime.trim()
              ? startTime.trim()
              : null,

          endTime:
            endTime &&
            endTime.trim()
              ? endTime.trim()
              : null,

          duration:
            duration &&
            duration.trim()
              ? duration.trim()
              : null,

          level:
            level &&
            level.trim()
              ? level.trim()
              : null,

          location:
            location &&
            location.trim()
              ? location.trim()
              : null,

          mode:
            mode &&
            mode.trim()
              ? mode.trim()
              : null,

          price: parsedPrice,

          whatYouLearn:
            normalizedWhatYouLearn,

          benefits:
            normalizedBenefits,

          rating:
            parsedRating,

          reviewCount:
            parsedReviewCount,

          teacherId:
            parsedTeacherId,

          status:
            parseBoolean(status, true),

          displayOrder:
            parsedDisplayOrder,
        },

        include: {
          teacher: true,
        },
      });


    res.status(201).json({
      success: true,
      message:
        'Yoga workshop created successfully',
      data: workshop,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// UPDATE WORKSHOP
// =====================================================
//
// PUT /api/admin/yoga/workshops/:id
// =====================================================

const updateYogaWorkshop = async (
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
        message: 'Invalid workshop ID',
      });
    }


    const existingWorkshop =
      await prisma.yogaWorkshop.findUnique({
        where: {
          id,
        },
      });


    if (!existingWorkshop) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga workshop not found',
      });
    }


    const {
      title,
      shortDescription,
      description,
      image,
      date,
      startTime,
      endTime,
      duration,
      level,
      location,
      mode,
      price,
      whatYouLearn,
      benefits,
      rating,
      reviewCount,
      teacherId,
      status,
      displayOrder,
    } = req.body;


    // TITLE

    if (
      title === undefined ||
      !title ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Workshop title is required',
      });
    }


    // TEACHER

    let parsedTeacherId =
      existingWorkshop.teacherId;

    if (teacherId !== undefined) {
      if (
        teacherId === null ||
        teacherId === ''
      ) {
        parsedTeacherId = null;
      } else {
        parsedTeacherId =
          Number(teacherId);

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
            message:
              'Yoga teacher not found',
          });
        }
      }
    }


    // PRICE

    let parsedPrice =
      existingWorkshop.price;

    if (price !== undefined) {
      try {
        parsedPrice =
          parseDecimal(
            price,
            'Workshop price',
            0
          );
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }
    }


    // RATING

    let parsedRating =
      existingWorkshop.rating;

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


    // REVIEW COUNT

    let parsedReviewCount =
      existingWorkshop.reviewCount;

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


    // DISPLAY ORDER

    let parsedDisplayOrder =
      existingWorkshop.displayOrder;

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


    // JSON FIELDS

    let normalizedWhatYouLearn =
      existingWorkshop.whatYouLearn;

    let normalizedBenefits =
      existingWorkshop.benefits;


    try {
      if (
        whatYouLearn !== undefined
      ) {
        normalizedWhatYouLearn =
          normalizeJsonArray(
            whatYouLearn,
            'What You Learn'
          );
      }

      if (
        benefits !== undefined
      ) {
        normalizedBenefits =
          normalizeJsonArray(
            benefits,
            'Benefits'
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


    // DATE

    let parsedDate =
      existingWorkshop.date;

    if (date !== undefined) {
      if (
        date === null ||
        date === ''
      ) {
        parsedDate = null;
      } else {
        parsedDate =
          new Date(date);

        if (
          Number.isNaN(
            parsedDate.getTime()
          )
        ) {
          return res.status(400).json({
            success: false,
            message: 'Invalid workshop date',
          });
        }
      }
    }


    // UPDATE

    const workshop =
      await prisma.yogaWorkshop.update({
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
              : existingWorkshop.shortDescription,

          description:
            description !== undefined
              ? (
                  description &&
                  description.trim()
                    ? description.trim()
                    : null
                )
              : existingWorkshop.description,

          image:
            image !== undefined
              ? (
                  image &&
                  image.trim()
                    ? image.trim()
                    : null
                )
              : existingWorkshop.image,

          date: parsedDate,

          startTime:
            startTime !== undefined
              ? (
                  startTime &&
                  startTime.trim()
                    ? startTime.trim()
                    : null
                )
              : existingWorkshop.startTime,

          endTime:
            endTime !== undefined
              ? (
                  endTime &&
                  endTime.trim()
                    ? endTime.trim()
                    : null
                )
              : existingWorkshop.endTime,

          duration:
            duration !== undefined
              ? (
                  duration &&
                  duration.trim()
                    ? duration.trim()
                    : null
                )
              : existingWorkshop.duration,

          level:
            level !== undefined
              ? (
                  level &&
                  level.trim()
                    ? level.trim()
                    : null
                )
              : existingWorkshop.level,

          location:
            location !== undefined
              ? (
                  location &&
                  location.trim()
                    ? location.trim()
                    : null
                )
              : existingWorkshop.location,

          mode:
            mode !== undefined
              ? (
                  mode &&
                  mode.trim()
                    ? mode.trim()
                    : null
                )
              : existingWorkshop.mode,

          price:
            parsedPrice,

          whatYouLearn:
            normalizedWhatYouLearn,

          benefits:
            normalizedBenefits,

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
                  existingWorkshop.status
                )
              : existingWorkshop.status,

          displayOrder:
            parsedDisplayOrder,
        },

        include: {
          teacher: true,
        },
      });


    res.status(200).json({
      success: true,
      message:
        'Yoga workshop updated successfully',
      data: workshop,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// UPDATE STATUS
// =====================================================
//
// PATCH /api/admin/yoga/workshops/:id/status
// =====================================================

const updateYogaWorkshopStatus = async (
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
        message: 'Invalid workshop ID',
      });
    }


    const workshop =
      await prisma.yogaWorkshop.findUnique({
        where: {
          id,
        },
      });


    if (!workshop) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga workshop not found',
      });
    }


    const updatedWorkshop =
      await prisma.yogaWorkshop.update({
        where: {
          id,
        },

        data: {
          status: !workshop.status,
        },

        include: {
          teacher: true,
        },
      });


    res.status(200).json({
      success: true,
      message:
        'Yoga workshop status updated successfully',
      data: updatedWorkshop,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// DELETE WORKSHOP
// =====================================================
//
// DELETE /api/admin/yoga/workshops/:id
// =====================================================

const deleteYogaWorkshop = async (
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
        message: 'Invalid workshop ID',
      });
    }


    const workshop =
      await prisma.yogaWorkshop.findUnique({
        where: {
          id,
        },
      });


    if (!workshop) {
      return res.status(404).json({
        success: false,
        message:
          'Yoga workshop not found',
      });
    }


    await prisma.yogaWorkshop.delete({
      where: {
        id,
      },
    });


    res.status(200).json({
      success: true,
      message:
        'Yoga workshop deleted successfully',
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  getYogaWorkshops,
  getYogaWorkshopById,
  createYogaWorkshop,
  updateYogaWorkshop,
  updateYogaWorkshopStatus,
  deleteYogaWorkshop,
};