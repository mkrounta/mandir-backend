const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET ALL YOGA TEACHERS
 * GET /api/admin/yoga/teachers
 *
 * Query:
 * ?page=1&limit=10&search=neha&status=true
 */
const getYogaTeachers = async (req, res, next) => {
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

    const skip = (page - 1) * limit;

    const where = {
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: 'insensitive',
                },
              },
              {
                specialization: {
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
            ],
          }
        : {}),

      ...(status !== undefined
        ? { status }
        : {}),
    };

    const [teachers, total] = await Promise.all([
      prisma.yogaTeacher.findMany({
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

        include: {
          _count: {
            select: {
              classes: true,
              workshops: true,
            },
          },
        },
      }),

      prisma.yogaTeacher.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Yoga teachers fetched successfully',

      data: teachers,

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
 * GET SINGLE YOGA TEACHER
 * GET /api/admin/yoga/teachers/:id
 */
const getYogaTeacherById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID',
      });
    }

    const teacher = await prisma.yogaTeacher.findUnique({
      where: {
        id,
      },

      include: {
        classes: {
          orderBy: {
            displayOrder: 'asc',
          },
        },

        workshops: {
          orderBy: [
            {
              displayOrder: 'asc',
            },
            {
              createdAt: 'desc',
            },
          ],
        },

        _count: {
          select: {
            classes: true,
            workshops: true,
          },
        },
      },
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Yoga teacher not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Yoga teacher fetched successfully',
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * CREATE YOGA TEACHER
 * POST /api/admin/yoga/teachers
 */
const createYogaTeacher = async (req, res, next) => {
  try {
    const {
      name,
      profileImage,
      bio,
      specialization,
      experience,
      languages,
      location,
      rating,
      reviewCount,
      status,
      displayOrder,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Teacher name is required',
      });
    }

    let parsedLanguages = null;

    if (
      languages !== undefined &&
      languages !== null &&
      languages !== ''
    ) {
      if (Array.isArray(languages)) {
        parsedLanguages = languages;
      } else if (typeof languages === 'string') {
        try {
          const parsed = JSON.parse(languages);

          if (!Array.isArray(parsed)) {
            return res.status(400).json({
              success: false,
              message: 'Languages must be an array',
            });
          }

          parsedLanguages = parsed;
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: 'Languages must be a valid JSON array',
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message: 'Languages must be an array',
        });
      }
    }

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

    let parsedStatus = true;

    if (status !== undefined) {
      if (
        status === true ||
        status === 'true' ||
        status === '1' ||
        status === 1
      ) {
        parsedStatus = true;
      } else if (
        status === false ||
        status === 'false' ||
        status === '0' ||
        status === 0
      ) {
        parsedStatus = false;
      }
    }

    const teacher = await prisma.yogaTeacher.create({
      data: {
        name: name.trim(),

        profileImage:
          profileImage?.trim() || null,

        bio:
          bio?.trim() || null,

        specialization:
          specialization?.trim() || null,

        experience:
          experience?.trim() || null,

        languages: parsedLanguages,

        location:
          location?.trim() || null,

        rating: parsedRating,

        reviewCount: parsedReviewCount,

        status: parsedStatus,

        displayOrder: parsedDisplayOrder,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Yoga teacher created successfully',
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * UPDATE YOGA TEACHER
 * PUT /api/admin/yoga/teachers/:id
 */
const updateYogaTeacher = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID',
      });
    }

    const existingTeacher =
      await prisma.yogaTeacher.findUnique({
        where: {
          id,
        },
      });

    if (!existingTeacher) {
      return res.status(404).json({
        success: false,
        message: 'Yoga teacher not found',
      });
    }

    const {
      name,
      profileImage,
      bio,
      specialization,
      experience,
      languages,
      location,
      rating,
      reviewCount,
      status,
      displayOrder,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Teacher name is required',
      });
    }

    let parsedLanguages =
      existingTeacher.languages;

    if (languages !== undefined) {
      if (
        languages === null ||
        languages === ''
      ) {
        parsedLanguages = null;
      } else if (Array.isArray(languages)) {
        parsedLanguages = languages;
      } else if (typeof languages === 'string') {
        try {
          const parsed = JSON.parse(languages);

          if (!Array.isArray(parsed)) {
            return res.status(400).json({
              success: false,
              message: 'Languages must be an array',
            });
          }

          parsedLanguages = parsed;
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: 'Languages must be a valid JSON array',
          });
        }
      } else {
        return res.status(400).json({
          success: false,
          message: 'Languages must be an array',
        });
      }
    }

    let parsedRating =
      existingTeacher.rating;

    if (rating !== undefined) {
      if (rating === null || rating === '') {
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
      existingTeacher.reviewCount;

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
      existingTeacher.displayOrder;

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

    let parsedStatus =
      existingTeacher.status;

    if (status !== undefined) {
      if (
        status === true ||
        status === 'true' ||
        status === '1' ||
        status === 1
      ) {
        parsedStatus = true;
      } else if (
        status === false ||
        status === 'false' ||
        status === '0' ||
        status === 0
      ) {
        parsedStatus = false;
      }
    }

    const teacher =
      await prisma.yogaTeacher.update({
        where: {
          id,
        },

        data: {
          name: name.trim(),

          profileImage:
            profileImage !== undefined
              ? profileImage?.trim() || null
              : existingTeacher.profileImage,

          bio:
            bio !== undefined
              ? bio?.trim() || null
              : existingTeacher.bio,

          specialization:
            specialization !== undefined
              ? specialization?.trim() || null
              : existingTeacher.specialization,

          experience:
            experience !== undefined
              ? experience?.trim() || null
              : existingTeacher.experience,

          languages: parsedLanguages,

          location:
            location !== undefined
              ? location?.trim() || null
              : existingTeacher.location,

          rating: parsedRating,

          reviewCount:
            parsedReviewCount,

          status:
            parsedStatus,

          displayOrder:
            parsedDisplayOrder,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga teacher updated successfully',
      data: teacher,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * UPDATE TEACHER STATUS
 * PATCH /api/admin/yoga/teachers/:id/status
 */
const updateYogaTeacherStatus = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID',
      });
    }

    const teacher =
      await prisma.yogaTeacher.findUnique({
        where: {
          id,
        },
      });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Yoga teacher not found',
      });
    }

    const updatedTeacher =
      await prisma.yogaTeacher.update({
        where: {
          id,
        },

        data: {
          status: !teacher.status,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga teacher status updated successfully',
      data: updatedTeacher,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * DELETE YOGA TEACHER
 * DELETE /api/admin/yoga/teachers/:id
 */
const deleteYogaTeacher = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID',
      });
    }

    const teacher =
      await prisma.yogaTeacher.findUnique({
        where: {
          id,
        },
      });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Yoga teacher not found',
      });
    }

    await prisma.yogaTeacher.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Yoga teacher deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getYogaTeachers,
  getYogaTeacherById,
  createYogaTeacher,
  updateYogaTeacher,
  updateYogaTeacherStatus,
  deleteYogaTeacher,
};