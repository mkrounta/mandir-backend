const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


// =====================================================
// YOGA HOME
// =====================================================
const getYogaHome = async (req, res, next) => {
  try {
    const settings = await prisma.yogaHomeSettings.findFirst({
      orderBy: {
        updatedAt: 'desc',
      },

      include: {
        banners: {
          where: {
            status: true,
          },

          orderBy: [
            {
              displayOrder: 'asc',
            },
            {
              createdAt: 'desc',
            },
          ],
        },

        sections: {
          where: {
            status: true,
          },

          orderBy: [
            {
              displayOrder: 'asc',
            },
            {
              createdAt: 'desc',
            },
          ],

          include: {
            items: {
              where: {
                status: true,
              },

              orderBy: [
                {
                  displayOrder: 'asc',
                },
                {
                  createdAt: 'desc',
                },
              ],
            },
          },
        },
      },
    });

    if (!settings) {
      return res.status(200).json({
        success: true,
        message: 'Yoga home fetched successfully',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Yoga home fetched successfully',
      data: settings,
    });

  } catch (error) {
    next(error);
  }
};


// =====================================================
// TEACHERS
// =====================================================

const getYogaTeachers = async (req, res, next) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    page = Number.isInteger(page) && page > 0 ? page : 1;
    limit = Number.isInteger(limit) && limit > 0 ? limit : 10;

    limit = Math.min(limit, 100);

    const search = req.query.search?.trim() || '';

    const where = {
      status: true,
    };

    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          bio: {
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
      ];
    }

    const skip = (page - 1) * limit;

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


const getYogaTeacherById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID',
      });
    }

    const teacher = await prisma.yogaTeacher.findFirst({
      where: {
        id,
        status: true,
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


// =====================================================
// CLASSES
// =====================================================

const getYogaClasses = async (req, res, next) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    page = Number.isInteger(page) && page > 0 ? page : 1;
    limit = Number.isInteger(limit) && limit > 0 ? limit : 10;

    limit = Math.min(limit, 100);

    const search = req.query.search?.trim() || '';

    const where = {
      status: true,
    };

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
          level: {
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

    const skip = (page - 1) * limit;

    const [classes, total] = await Promise.all([
      prisma.yogaClass.findMany({
        where,

        include: {
          teacher: true,

          schedules: {
            where: {
              status: true,
            },

            orderBy: [
              {
                dayOfWeek: 'asc',
              },
              {
                startTime: 'asc',
              },
            ],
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


const getYogaClassById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass = await prisma.yogaClass.findFirst({
      where: {
        id,
        status: true,
      },

      include: {
        teacher: true,

        schedules: {
          where: {
            status: true,
          },

          orderBy: [
            {
              dayOfWeek: 'asc',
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


const getYogaClassSchedules = async (req, res, next) => {
  try {
    const classId = Number(req.params.id);

    if (!Number.isInteger(classId) || classId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass = await prisma.yogaClass.findFirst({
      where: {
        id: classId,
        status: true,
      },
    });

    if (!yogaClass) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class not found',
      });
    }

    const schedules =
      await prisma.yogaClassSchedule.findMany({
        where: {
          classId,
          status: true,
        },

        orderBy: [
          {
            dayOfWeek: 'asc',
          },
          {
            startTime: 'asc',
          },
        ],
      });

    res.status(200).json({
      success: true,
      message:
        'Yoga class schedules fetched successfully',
      data: schedules,
    });
  } catch (error) {
    next(error);
  }
};


// =====================================================
// RETREATS
// =====================================================

const getYogaRetreats = async (req, res, next) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    page = Number.isInteger(page) && page > 0 ? page : 1;
    limit = Number.isInteger(limit) && limit > 0 ? limit : 10;

    limit = Math.min(limit, 100);

    const search = req.query.search?.trim() || '';

    const where = {
      status: true,
    };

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

    const skip = (page - 1) * limit;

    const [retreats, total] = await Promise.all([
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

    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      message: 'Yoga retreats fetched successfully',
      data: retreats,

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


const getYogaRetreatById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid retreat ID',
      });
    }

    const retreat = await prisma.yogaRetreat.findFirst({
      where: {
        id,
        status: true,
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
      message: 'Yoga retreat fetched successfully',
      data: retreat,
    });
  } catch (error) {
    next(error);
  }
};


// =====================================================
// WORKSHOPS
// =====================================================

const getYogaWorkshops = async (req, res, next) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    page = Number.isInteger(page) && page > 0 ? page : 1;
    limit = Number.isInteger(limit) && limit > 0 ? limit : 10;

    limit = Math.min(limit, 100);

    const search = req.query.search?.trim() || '';

    const where = {
      status: true,
    };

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
          level: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          mode: {
            contains: search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const skip = (page - 1) * limit;

    const [workshops, total] = await Promise.all([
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

    const totalPages = Math.ceil(total / limit);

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
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};


const getYogaWorkshopById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid workshop ID',
      });
    }

    const workshop =
      await prisma.yogaWorkshop.findFirst({
        where: {
          id,
          status: true,
        },

        include: {
          teacher: true,
        },
      });

    if (!workshop) {
      return res.status(404).json({
        success: false,
        message: 'Yoga workshop not found',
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
// PROGRAMS
// =====================================================

const getYogaPrograms = async (req, res, next) => {
  try {
    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 10;

    page = Number.isInteger(page) && page > 0 ? page : 1;
    limit = Number.isInteger(limit) && limit > 0 ? limit : 10;

    limit = Math.min(limit, 100);

    const search = req.query.search?.trim() || '';

    const where = {
      status: true,
    };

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

    const skip = (page - 1) * limit;

    const [programs, total] = await Promise.all([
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

    const totalPages = Math.ceil(total / limit);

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
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};


const getYogaProgramById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid program ID',
      });
    }

    const program =
      await prisma.yogaProgram.findFirst({
        where: {
          id,
          status: true,
        },
      });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: 'Yoga program not found',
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


module.exports = {
  getYogaHome,

  getYogaTeachers,
  getYogaTeacherById,

  getYogaClasses,
  getYogaClassById,
  getYogaClassSchedules,

  getYogaRetreats,
  getYogaRetreatById,

  getYogaWorkshops,
  getYogaWorkshopById,

  getYogaPrograms,
  getYogaProgramById,
};