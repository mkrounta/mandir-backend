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
 * Parse integer safely
 */
const parseInteger = (value, defaultValue = 0) => {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
};

/**
 * Normalize JSON array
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
        throw new Error();
      }

      return parsed;
    } catch (error) {
      throw new Error(`${fieldName} must be a valid JSON array`);
    }
  }

  throw new Error(`${fieldName} must be an array`);
};

/**
 * Get or create Yoga Home Settings
 */
const getOrCreateYogaHomeSettings = async () => {
  let settings = await prisma.yogaHomeSettings.findFirst();

  if (!settings) {
    settings = await prisma.yogaHomeSettings.create({
      data: {
        title: 'Yoga',
        subtitle: null,
      },
    });
  }

  return settings;
};


/**
 * =========================================================
 * GET YOGA HOME
 * =========================================================
 *
 * GET /api/admin/yoga/home
 *
 * Returns complete Yoga Home data.
 * Admin gets active + inactive content.
 */
const getYogaHome = async (req, res, next) => {
  try {
    const settings = await getOrCreateYogaHomeSettings();

    const home = await prisma.yogaHomeSettings.findUnique({
      where: {
        id: settings.id,
      },

      include: {
        banners: {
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

    res.status(200).json({
      success: true,
      message: 'Yoga Home fetched successfully',
      data: home,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * UPDATE YOGA HOME SETTINGS
 * =========================================================
 *
 * PUT /api/admin/yoga/home/settings
 */
const updateYogaHomeSettings = async (req, res, next) => {
  try {
    const {
      title,
      subtitle,
    } = req.body;

    const settings = await getOrCreateYogaHomeSettings();

    const updatedSettings =
      await prisma.yogaHomeSettings.update({
        where: {
          id: settings.id,
        },

        data: {
          title:
            title !== undefined
              ? title && title.trim()
                ? title.trim()
                : null
              : settings.title,

          subtitle:
            subtitle !== undefined
              ? subtitle && subtitle.trim()
                ? subtitle.trim()
                : null
              : settings.subtitle,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga Home settings updated successfully',
      data: updatedSettings,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * CREATE BANNER
 * =========================================================
 *
 * POST /api/admin/yoga/home/banners
 */
const createYogaHomeBanner = async (req, res, next) => {
  try {
    const {
      title,
      subtitle,
      description,
      image,
      buttonText,
      linkType,
      linkId,
      status,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Banner title is required',
      });
    }

    const settings = await getOrCreateYogaHomeSettings();

    const parsedDisplayOrder =
      parseInteger(displayOrder, 0);

    if (parsedDisplayOrder === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid display order',
      });
    }

    let parsedLinkId = null;

    if (
      linkId !== undefined &&
      linkId !== null &&
      linkId !== ''
    ) {
      parsedLinkId = Number(linkId);

      if (
        !Number.isInteger(parsedLinkId) ||
        parsedLinkId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid link ID',
        });
      }
    }

    const banner = await prisma.yogaHomeBanner.create({
      data: {
        homeSettingsId: settings.id,

        title: title.trim(),

        subtitle:
          subtitle && subtitle.trim()
            ? subtitle.trim()
            : null,

        description:
          description && description.trim()
            ? description.trim()
            : null,

        image:
          image && image.trim()
            ? image.trim()
            : null,

        buttonText:
          buttonText && buttonText.trim()
            ? buttonText.trim()
            : null,

        linkType:
          linkType && linkType.trim()
            ? linkType.trim()
            : null,

        linkId: parsedLinkId,

        status: parseBoolean(status, true),

        displayOrder: parsedDisplayOrder,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Yoga Home banner created successfully',
      data: banner,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * UPDATE BANNER
 * =========================================================
 *
 * PUT /api/admin/yoga/home/banners/:id
 */
const updateYogaHomeBanner = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid banner ID',
      });
    }

    const existingBanner =
      await prisma.yogaHomeBanner.findUnique({
        where: {
          id,
        },
      });

    if (!existingBanner) {
      return res.status(404).json({
        success: false,
        message: 'Yoga Home banner not found',
      });
    }

    const {
      title,
      subtitle,
      description,
      image,
      buttonText,
      linkType,
      linkId,
      status,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Banner title is required',
      });
    }

    let parsedDisplayOrder =
      existingBanner.displayOrder;

    if (displayOrder !== undefined) {
      parsedDisplayOrder =
        parseInteger(
          displayOrder,
          existingBanner.displayOrder
        );

      if (parsedDisplayOrder === null) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }
    }

    let parsedLinkId =
      existingBanner.linkId;

    if (linkId !== undefined) {
      if (linkId === null || linkId === '') {
        parsedLinkId = null;
      } else {
        parsedLinkId = Number(linkId);

        if (
          !Number.isInteger(parsedLinkId) ||
          parsedLinkId <= 0
        ) {
          return res.status(400).json({
            success: false,
            message: 'Invalid link ID',
          });
        }
      }
    }

    const banner =
      await prisma.yogaHomeBanner.update({
        where: {
          id,
        },

        data: {
          title: title.trim(),

          subtitle:
            subtitle !== undefined
              ? subtitle && subtitle.trim()
                ? subtitle.trim()
                : null
              : existingBanner.subtitle,

          description:
            description !== undefined
              ? description && description.trim()
                ? description.trim()
                : null
              : existingBanner.description,

          image:
            image !== undefined
              ? image && image.trim()
                ? image.trim()
                : null
              : existingBanner.image,

          buttonText:
            buttonText !== undefined
              ? buttonText && buttonText.trim()
                ? buttonText.trim()
                : null
              : existingBanner.buttonText,

          linkType:
            linkType !== undefined
              ? linkType && linkType.trim()
                ? linkType.trim()
                : null
              : existingBanner.linkType,

          linkId: parsedLinkId,

          status:
            status !== undefined
              ? parseBoolean(
                  status,
                  existingBanner.status
                )
              : existingBanner.status,

          displayOrder: parsedDisplayOrder,
        },
      });

    res.status(200).json({
      success: true,
      message: 'Yoga Home banner updated successfully',
      data: banner,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * =========================================================
 * TOGGLE BANNER STATUS
 * =========================================================
 *
 * PATCH /api/admin/yoga/home/banners/:id/status
 */
const updateYogaHomeBannerStatus =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid banner ID',
        });
      }

      const banner =
        await prisma.yogaHomeBanner.findUnique({
          where: {
            id,
          },
        });

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home banner not found',
        });
      }

      const updatedBanner =
        await prisma.yogaHomeBanner.update({
          where: {
            id,
          },

          data: {
            status: !banner.status,
          },
        });

      res.status(200).json({
        success: true,
        message: 'Yoga Home banner status updated successfully',
        data: updatedBanner,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * DELETE BANNER
 * =========================================================
 *
 * DELETE /api/admin/yoga/home/banners/:id
 */
const deleteYogaHomeBanner =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid banner ID',
        });
      }

      const banner =
        await prisma.yogaHomeBanner.findUnique({
          where: {
            id,
          },
        });

      if (!banner) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home banner not found',
        });
      }

      await prisma.yogaHomeBanner.delete({
        where: {
          id,
        },
      });

      res.status(200).json({
        success: true,
        message: 'Yoga Home banner deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * CREATE SECTION
 * =========================================================
 *
 * POST /api/admin/yoga/home/sections
 */
const createYogaHomeSection =
  async (req, res, next) => {
    try {
      const {
        title,
        subtitle,
        sectionType,
        status,
        displayOrder,
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Section title is required',
        });
      }

      if (!sectionType || !sectionType.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Section type is required',
        });
      }

      const settings =
        await getOrCreateYogaHomeSettings();

      const parsedDisplayOrder =
        parseInteger(displayOrder, 0);

      if (parsedDisplayOrder === null) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }

      const section =
        await prisma.yogaHomeSection.create({
          data: {
            homeSettingsId: settings.id,

            title: title.trim(),

            subtitle:
              subtitle && subtitle.trim()
                ? subtitle.trim()
                : null,

            sectionType:
              sectionType.trim(),

            status:
              parseBoolean(status, true),

            displayOrder:
              parsedDisplayOrder,
          },
        });

      res.status(201).json({
        success: true,
        message: 'Yoga Home section created successfully',
        data: section,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * UPDATE SECTION
 * =========================================================
 *
 * PUT /api/admin/yoga/home/sections/:id
 */
const updateYogaHomeSection =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid section ID',
        });
      }

      const existingSection =
        await prisma.yogaHomeSection.findUnique({
          where: {
            id,
          },
        });

      if (!existingSection) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home section not found',
        });
      }

      const {
        title,
        subtitle,
        sectionType,
        status,
        displayOrder,
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Section title is required',
        });
      }

      if (
        !sectionType ||
        !sectionType.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Section type is required',
        });
      }

      let parsedDisplayOrder =
        existingSection.displayOrder;

      if (displayOrder !== undefined) {
        parsedDisplayOrder =
          parseInteger(
            displayOrder,
            existingSection.displayOrder
          );

        if (parsedDisplayOrder === null) {
          return res.status(400).json({
            success: false,
            message: 'Invalid display order',
          });
        }
      }

      const section =
        await prisma.yogaHomeSection.update({
          where: {
            id,
          },

          data: {
            title: title.trim(),

            subtitle:
              subtitle !== undefined
                ? subtitle && subtitle.trim()
                  ? subtitle.trim()
                  : null
                : existingSection.subtitle,

            sectionType:
              sectionType.trim(),

            status:
              status !== undefined
                ? parseBoolean(
                    status,
                    existingSection.status
                  )
                : existingSection.status,

            displayOrder:
              parsedDisplayOrder,
          },
        });

      res.status(200).json({
        success: true,
        message: 'Yoga Home section updated successfully',
        data: section,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * TOGGLE SECTION STATUS
 * =========================================================
 *
 * PATCH /api/admin/yoga/home/sections/:id/status
 */
const updateYogaHomeSectionStatus =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid section ID',
        });
      }

      const section =
        await prisma.yogaHomeSection.findUnique({
          where: {
            id,
          },
        });

      if (!section) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home section not found',
        });
      }

      const updatedSection =
        await prisma.yogaHomeSection.update({
          where: {
            id,
          },

          data: {
            status: !section.status,
          },
        });

      res.status(200).json({
        success: true,
        message: 'Yoga Home section status updated successfully',
        data: updatedSection,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * DELETE SECTION
 * =========================================================
 *
 * DELETE /api/admin/yoga/home/sections/:id
 *
 * Items automatically deleted because schema uses Cascade.
 */
const deleteYogaHomeSection =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid section ID',
        });
      }

      const section =
        await prisma.yogaHomeSection.findUnique({
          where: {
            id,
          },
        });

      if (!section) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home section not found',
        });
      }

      await prisma.yogaHomeSection.delete({
        where: {
          id,
        },
      });

      res.status(200).json({
        success: true,
        message: 'Yoga Home section deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * CREATE SECTION ITEM
 * =========================================================
 *
 * POST /api/admin/yoga/home/sections/:sectionId/items
 */
const createYogaHomeItem =
  async (req, res, next) => {
    try {
      const sectionId =
        Number(req.params.sectionId);

      if (
        !sectionId ||
        Number.isNaN(sectionId)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid section ID',
        });
      }

      const section =
        await prisma.yogaHomeSection.findUnique({
          where: {
            id: sectionId,
          },
        });

      if (!section) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home section not found',
        });
      }

      const {
        title,
        subtitle,
        description,
        image,
        icon,
        linkType,
        linkId,
        status,
        displayOrder,
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Item title is required',
        });
      }

      const parsedDisplayOrder =
        parseInteger(displayOrder, 0);

      if (parsedDisplayOrder === null) {
        return res.status(400).json({
          success: false,
          message: 'Invalid display order',
        });
      }

      let parsedLinkId = null;

      if (
        linkId !== undefined &&
        linkId !== null &&
        linkId !== ''
      ) {
        parsedLinkId = Number(linkId);

        if (
          !Number.isInteger(parsedLinkId) ||
          parsedLinkId <= 0
        ) {
          return res.status(400).json({
            success: false,
            message: 'Invalid link ID',
          });
        }
      }

      const item =
        await prisma.yogaHomeItem.create({
          data: {
            sectionId,

            title: title.trim(),

            subtitle:
              subtitle && subtitle.trim()
                ? subtitle.trim()
                : null,

            description:
              description && description.trim()
                ? description.trim()
                : null,

            image:
              image && image.trim()
                ? image.trim()
                : null,

            icon:
              icon && icon.trim()
                ? icon.trim()
                : null,

            linkType:
              linkType && linkType.trim()
                ? linkType.trim()
                : null,

            linkId: parsedLinkId,

            status:
              parseBoolean(status, true),

            displayOrder:
              parsedDisplayOrder,
          },
        });

      res.status(201).json({
        success: true,
        message: 'Yoga Home item created successfully',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * UPDATE ITEM
 * =========================================================
 *
 * PUT /api/admin/yoga/home/items/:id
 */
const updateYogaHomeItem =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item ID',
        });
      }

      const existingItem =
        await prisma.yogaHomeItem.findUnique({
          where: {
            id,
          },
        });

      if (!existingItem) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home item not found',
        });
      }

      const {
        title,
        subtitle,
        description,
        image,
        icon,
        linkType,
        linkId,
        status,
        displayOrder,
      } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Item title is required',
        });
      }

      let parsedDisplayOrder =
        existingItem.displayOrder;

      if (displayOrder !== undefined) {
        parsedDisplayOrder =
          parseInteger(
            displayOrder,
            existingItem.displayOrder
          );

        if (parsedDisplayOrder === null) {
          return res.status(400).json({
            success: false,
            message: 'Invalid display order',
          });
        }
      }

      let parsedLinkId =
        existingItem.linkId;

      if (linkId !== undefined) {
        if (linkId === null || linkId === '') {
          parsedLinkId = null;
        } else {
          parsedLinkId = Number(linkId);

          if (
            !Number.isInteger(parsedLinkId) ||
            parsedLinkId <= 0
          ) {
            return res.status(400).json({
              success: false,
              message: 'Invalid link ID',
            });
          }
        }
      }

      const item =
        await prisma.yogaHomeItem.update({
          where: {
            id,
          },

          data: {
            title: title.trim(),

            subtitle:
              subtitle !== undefined
                ? subtitle && subtitle.trim()
                  ? subtitle.trim()
                  : null
                : existingItem.subtitle,

            description:
              description !== undefined
                ? description && description.trim()
                  ? description.trim()
                  : null
                : existingItem.description,

            image:
              image !== undefined
                ? image && image.trim()
                  ? image.trim()
                  : null
                : existingItem.image,

            icon:
              icon !== undefined
                ? icon && icon.trim()
                  ? icon.trim()
                  : null
                : existingItem.icon,

            linkType:
              linkType !== undefined
                ? linkType && linkType.trim()
                  ? linkType.trim()
                  : null
                : existingItem.linkType,

            linkId: parsedLinkId,

            status:
              status !== undefined
                ? parseBoolean(
                    status,
                    existingItem.status
                  )
                : existingItem.status,

            displayOrder:
              parsedDisplayOrder,
          },
        });

      res.status(200).json({
        success: true,
        message: 'Yoga Home item updated successfully',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * TOGGLE ITEM STATUS
 * =========================================================
 *
 * PATCH /api/admin/yoga/home/items/:id/status
 */
const updateYogaHomeItemStatus =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item ID',
        });
      }

      const item =
        await prisma.yogaHomeItem.findUnique({
          where: {
            id,
          },
        });

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home item not found',
        });
      }

      const updatedItem =
        await prisma.yogaHomeItem.update({
          where: {
            id,
          },

          data: {
            status: !item.status,
          },
        });

      res.status(200).json({
        success: true,
        message: 'Yoga Home item status updated successfully',
        data: updatedItem,
      });
    } catch (error) {
      next(error);
    }
  };


/**
 * =========================================================
 * DELETE ITEM
 * =========================================================
 *
 * DELETE /api/admin/yoga/home/items/:id
 */
const deleteYogaHomeItem =
  async (req, res, next) => {
    try {
      const id = Number(req.params.id);

      if (!id || Number.isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid item ID',
        });
      }

      const item =
        await prisma.yogaHomeItem.findUnique({
          where: {
            id,
          },
        });

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Yoga Home item not found',
        });
      }

      await prisma.yogaHomeItem.delete({
        where: {
          id,
        },
      });

      res.status(200).json({
        success: true,
        message: 'Yoga Home item deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };


module.exports = {
  getYogaHome,
  updateYogaHomeSettings,

  createYogaHomeBanner,
  updateYogaHomeBanner,
  updateYogaHomeBannerStatus,
  deleteYogaHomeBanner,

  createYogaHomeSection,
  updateYogaHomeSection,
  updateYogaHomeSectionStatus,
  deleteYogaHomeSection,

  createYogaHomeItem,
  updateYogaHomeItem,
  updateYogaHomeItemStatus,
  deleteYogaHomeItem,
};