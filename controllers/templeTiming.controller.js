const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/temples/:templeId/timings
 * Get all active timings for a temple
 */
const getTempleTimings = async (req, res, next) => {
  try {
    const templeId = Number(req.params.templeId);

    if (!templeId || Number.isNaN(templeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid temple ID',
      });
    }

    const temple = await prisma.temple.findUnique({
      where: {
        id: templeId,
      },
      select: {
        id: true,
      },
    });

    if (!temple) {
      return res.status(404).json({
        success: false,
        message: 'Temple not found',
      });
    }

    const timings = await prisma.templeTiming.findMany({
      where: {
        templeId,
        status: true,
      },
      orderBy: {
        displayOrder: 'asc',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple timings fetched successfully',
      data: timings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/temples/:templeId/timings
 * Create timing for a temple
 */
const createTempleTiming = async (req, res, next) => {
  try {
    const templeId = Number(req.params.templeId);

    if (!templeId || Number.isNaN(templeId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid temple ID',
      });
    }

    const temple = await prisma.temple.findUnique({
      where: {
        id: templeId,
      },
      select: {
        id: true,
      },
    });

    if (!temple) {
      return res.status(404).json({
        success: false,
        message: 'Temple not found',
      });
    }

    const {
      title,
      startTime,
      endTime,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Timing title is required',
      });
    }

    const timing = await prisma.templeTiming.create({
      data: {
        templeId,
        title: title.trim(),
        startTime: startTime || null,
        endTime: endTime || null,
        displayOrder:
          displayOrder !== undefined &&
          displayOrder !== null &&
          displayOrder !== ''
            ? Number(displayOrder)
            : 0,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Temple timing created successfully',
      data: timing,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/temple-timings/:id
 * Update temple timing
 */
const updateTempleTiming = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timing ID',
      });
    }

    const existingTiming = await prisma.templeTiming.findUnique({
      where: {
        id,
      },
    });

    if (!existingTiming) {
      return res.status(404).json({
        success: false,
        message: 'Temple timing not found',
      });
    }

    const {
      title,
      startTime,
      endTime,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Timing title is required',
      });
    }

    const timing = await prisma.templeTiming.update({
      where: {
        id,
      },
      data: {
        title: title.trim(),
        startTime:
          startTime !== undefined
            ? startTime || null
            : existingTiming.startTime,
        endTime:
          endTime !== undefined
            ? endTime || null
            : existingTiming.endTime,
        displayOrder:
          displayOrder !== undefined &&
          displayOrder !== null &&
          displayOrder !== ''
            ? Number(displayOrder)
            : existingTiming.displayOrder,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple timing updated successfully',
      data: timing,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/temple-timings/:id
 * Delete temple timing
 */
const deleteTempleTiming = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timing ID',
      });
    }

    const timing = await prisma.templeTiming.findUnique({
      where: {
        id,
      },
    });

    if (!timing) {
      return res.status(404).json({
        success: false,
        message: 'Temple timing not found',
      });
    }

    await prisma.templeTiming.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple timing deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/temple-timings/:id/status
 * Enable / disable timing
 */
const updateTempleTimingStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid timing ID',
      });
    }

    const timing = await prisma.templeTiming.findUnique({
      where: {
        id,
      },
    });

    if (!timing) {
      return res.status(404).json({
        success: false,
        message: 'Temple timing not found',
      });
    }

    const updatedTiming = await prisma.templeTiming.update({
      where: {
        id,
      },
      data: {
        status: !timing.status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Temple timing status updated successfully',
      data: updatedTiming,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTempleTimings,
  createTempleTiming,
  updateTempleTiming,
  deleteTempleTiming,
  updateTempleTimingStatus,
};