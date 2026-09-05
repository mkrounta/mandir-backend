const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();


/**
 * GET CLASS SCHEDULES
 *
 * GET /api/admin/yoga/classes/:classId/schedules
 */
const getYogaClassSchedules = async (
  req,
  res,
  next
) => {
  try {
    const classId = Number(req.params.classId);

    if (!Number.isInteger(classId) || classId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass =
      await prisma.yogaClass.findUnique({
        where: {
          id: classId,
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
          yogaClassId: classId,
        },

        orderBy: [
          {
            date: 'asc',
          },
          {
            startTime: 'asc',
          },
        ],
      });

    res.status(200).json({
      success: true,
      message: 'Yoga class schedules fetched successfully',
      data: schedules,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * CREATE SCHEDULE
 *
 * POST /api/admin/yoga/classes/:classId/schedules
 */
const createYogaClassSchedule = async (
  req,
  res,
  next
) => {
  try {
    const classId = Number(req.params.classId);

    if (!Number.isInteger(classId) || classId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid class ID',
      });
    }

    const yogaClass =
      await prisma.yogaClass.findUnique({
        where: {
          id: classId,
        },
      });

    if (!yogaClass) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class not found',
      });
    }

    const {
      date,
      startTime,
      endTime,
      status,
      displayOrder,
    } = req.body;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Schedule date is required',
      });
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule date',
      });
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

    const parsedStatus =
      status === undefined
        ? true
        : (
            status === true ||
            status === 'true' ||
            status === '1' ||
            status === 1
          );

    const schedule =
      await prisma.yogaClassSchedule.create({
        data: {
          yogaClassId: classId,

          date: parsedDate,

          startTime:
            startTime?.trim() || null,

          endTime:
            endTime?.trim() || null,

          status: parsedStatus,

          displayOrder: parsedDisplayOrder,
        },
      });

    res.status(201).json({
      success: true,
      message: 'Yoga class schedule created successfully',
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * UPDATE SCHEDULE
 *
 * PUT /api/admin/yoga/schedules/:id
 */
const updateYogaClassSchedule = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule ID',
      });
    }

    const existingSchedule =
      await prisma.yogaClassSchedule.findUnique({
        where: {
          id,
        },
      });

    if (!existingSchedule) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class schedule not found',
      });
    }

    const {
      date,
      startTime,
      endTime,
      status,
      displayOrder,
    } = req.body;

    let parsedDate =
      existingSchedule.date;

    if (date !== undefined) {
      parsedDate = new Date(date);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid schedule date',
        });
      }
    }

    let parsedDisplayOrder =
      existingSchedule.displayOrder;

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
      existingSchedule.status;

    if (status !== undefined) {
      parsedStatus =
        status === true ||
        status === 'true' ||
        status === '1' ||
        status === 1;
    }

    const schedule =
      await prisma.yogaClassSchedule.update({
        where: {
          id,
        },

        data: {
          date: parsedDate,

          startTime:
            startTime !== undefined
              ? startTime?.trim() || null
              : existingSchedule.startTime,

          endTime:
            endTime !== undefined
              ? endTime?.trim() || null
              : existingSchedule.endTime,

          status: parsedStatus,

          displayOrder:
            parsedDisplayOrder,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga class schedule updated successfully',
      data: schedule,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * TOGGLE SCHEDULE STATUS
 *
 * PATCH /api/admin/yoga/schedules/:id/status
 */
const updateYogaClassScheduleStatus =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid schedule ID',
        });
      }

      const schedule =
        await prisma.yogaClassSchedule.findUnique({
          where: {
            id,
          },
        });

      if (!schedule) {
        return res.status(404).json({
          success: false,
          message: 'Yoga class schedule not found',
        });
      }

      const updatedSchedule =
        await prisma.yogaClassSchedule.update({
          where: {
            id,
          },

          data: {
            status: !schedule.status,
          },
        });

      res.status(200).json({
        success: true,
        message: 'Yoga class schedule status updated successfully',
        data: updatedSchedule,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * DELETE SCHEDULE
 *
 * DELETE /api/admin/yoga/schedules/:id
 */
const deleteYogaClassSchedule = async (
  req,
  res,
  next
) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule ID',
      });
    }

    const schedule =
      await prisma.yogaClassSchedule.findUnique({
        where: {
          id,
        },
      });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Yoga class schedule not found',
      });
    }

    await prisma.yogaClassSchedule.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Yoga class schedule deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getYogaClassSchedules,
  createYogaClassSchedule,
  updateYogaClassSchedule,
  updateYogaClassScheduleStatus,
  deleteYogaClassSchedule,
};