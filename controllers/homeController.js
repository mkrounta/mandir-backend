const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/home
 * Public API
 * Get complete active Home screen data
 */
const getHome = async (req, res, next) => {
  try {
    const homeSettings = await prisma.homeSettings.findFirst({
      include: {
        sections: {
          where: {
            status: true,
          },
          include: {
            items: {
              where: {
                status: true,
              },
              orderBy: {
                displayOrder: 'asc',
              },
            },
          },
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    });

    if (!homeSettings) {
      return res.status(200).json({
        success: true,
        message: 'Home data fetched successfully',
        data: {
          greeting: null,
          quickActions: {
            id: null,
            title: 'Quick Actions',
            subtitle: null,
            items: [],
          },
          spiritualJourney: {
            id: null,
            title: 'Spiritual Journey',
            subtitle: null,
            items: [],
          },
          continueJourney: {
            id: null,
            title: 'Continue Your Journey',
            subtitle: null,
            items: [],
          },
          exploreCategories: {
            id: null,
            title: 'Explore Categories',
            subtitle: null,
            items: [],
          },
        },
      });
    }

    const sections = homeSettings.sections;

    const getSectionItems = (title) => {
      const section = sections.find(
        (item) =>
          item.title.toLowerCase().trim() === title.toLowerCase().trim()
      );

      return section
        ? {
            id: section.id,
            title: section.title,
            subtitle: section.subtitle,
            items: section.items,
          }
        : {
            id: null,
            title,
            subtitle: null,
            items: [],
          };
    };

    res.status(200).json({
      success: true,
      message: 'Home data fetched successfully',
      data: {
        greeting: homeSettings.greeting,

        quickActions: getSectionItems('Quick Actions'),

        spiritualJourney: getSectionItems('Spiritual Journey'),

        continueJourney: getSectionItems('Continue Your Journey'),

        exploreCategories: getSectionItems('Explore Categories'),
      },
    });
  } catch (error) {
    next(error);
  }
};


/**
 * POST /api/home/update
 * Existing Admin API
 * Create / update complete Home screen data
 */
const updateHome = async (req, res, next) => {
  try {
    const {
      greeting,
      sections,
    } = req.body;

    // Validate sections
    if (sections !== undefined && !Array.isArray(sections)) {
      return res.status(400).json({
        success: false,
        message: 'Sections must be an array',
      });
    }

    // Get existing Home Settings
    let homeSettings = await prisma.homeSettings.findFirst();

    // Create Home Settings if not exists
    if (!homeSettings) {
      homeSettings = await prisma.homeSettings.create({
        data: {
          greeting: greeting || null,
        },
      });
    } else {
      homeSettings = await prisma.homeSettings.update({
        where: {
          id: homeSettings.id,
        },
        data: {
          greeting:
            greeting !== undefined
              ? greeting || null
              : homeSettings.greeting,
        },
      });
    }

    // Update sections
    if (sections !== undefined) {
      for (const sectionData of sections) {
        const {
          id,
          title,
          subtitle,
          status,
          displayOrder,
          items,
        } = sectionData;

        if (!title || !title.trim()) {
          return res.status(400).json({
            success: false,
            message: 'Section title is required',
          });
        }

        let section;

        // Update existing section
        if (id) {
          section = await prisma.homeSection.findFirst({
            where: {
              id: Number(id),
              homeSettingsId: homeSettings.id,
            },
          });

          if (!section) {
            return res.status(404).json({
              success: false,
              message: `Home section ${id} not found`,
            });
          }

          section = await prisma.homeSection.update({
            where: {
              id: section.id,
            },
            data: {
              title: title.trim(),

              subtitle:
                subtitle !== undefined
                  ? subtitle || null
                  : section.subtitle,

              status:
                status !== undefined
                  ? Boolean(status)
                  : section.status,

              displayOrder:
                displayOrder !== undefined
                  ? Number(displayOrder)
                  : section.displayOrder,
            },
          });
        }

        // Create new section
        else {
          section = await prisma.homeSection.create({
            data: {
              homeSettingsId: homeSettings.id,

              title: title.trim(),

              subtitle: subtitle || null,

              status:
                status !== undefined
                  ? Boolean(status)
                  : true,

              displayOrder:
                displayOrder !== undefined
                  ? Number(displayOrder)
                  : 0,
            },
          });
        }

        // Update section items
        if (items !== undefined) {
          if (!Array.isArray(items)) {
            return res.status(400).json({
              success: false,
              message: `Items for "${title}" must be an array`,
            });
          }

          for (const itemData of items) {
            const {
              id: itemId,
              title: itemTitle,
              subtitle: itemSubtitle,
              description,
              image,
              icon,
              linkType,
              linkId,
              status: itemStatus,
              displayOrder: itemDisplayOrder,
            } = itemData;

            if (!itemTitle || !itemTitle.trim()) {
              return res.status(400).json({
                success: false,
                message: `Item title is required in "${title}"`,
              });
            }

            // Update existing item
            if (itemId) {
              const existingItem = await prisma.homeItem.findFirst({
                where: {
                  id: Number(itemId),
                  homeSectionId: section.id,
                },
              });

              if (!existingItem) {
                return res.status(404).json({
                  success: false,
                  message: `Home item ${itemId} not found`,
                });
              }

              await prisma.homeItem.update({
                where: {
                  id: existingItem.id,
                },
                data: {
                  title: itemTitle.trim(),

                  subtitle:
                    itemSubtitle !== undefined
                      ? itemSubtitle || null
                      : existingItem.subtitle,

                  description:
                    description !== undefined
                      ? description || null
                      : existingItem.description,

                  image:
                    image !== undefined
                      ? image || null
                      : existingItem.image,

                  icon:
                    icon !== undefined
                      ? icon || null
                      : existingItem.icon,

                  linkType:
                    linkType !== undefined
                      ? linkType || null
                      : existingItem.linkType,

                  linkId:
                    linkId !== undefined
                      ? linkId === null || linkId === ''
                        ? null
                        : Number(linkId)
                      : existingItem.linkId,

                  status:
                    itemStatus !== undefined
                      ? Boolean(itemStatus)
                      : existingItem.status,

                  displayOrder:
                    itemDisplayOrder !== undefined
                      ? Number(itemDisplayOrder)
                      : existingItem.displayOrder,
                },
              });
            }

            // Create new item
            else {
              await prisma.homeItem.create({
                data: {
                  homeSectionId: section.id,

                  title: itemTitle.trim(),

                  subtitle: itemSubtitle || null,

                  description: description || null,

                  image: image || null,

                  icon: icon || null,

                  linkType: linkType || null,

                  linkId:
                    linkId === undefined ||
                    linkId === null ||
                    linkId === ''
                      ? null
                      : Number(linkId),

                  status:
                    itemStatus !== undefined
                      ? Boolean(itemStatus)
                      : true,

                  displayOrder:
                    itemDisplayOrder !== undefined
                      ? Number(itemDisplayOrder)
                      : 0,
                },
              });
            }
          }
        }
      }
    }

    // Return updated Home
    const updatedHome = await prisma.homeSettings.findUnique({
      where: {
        id: homeSettings.id,
      },
      include: {
        sections: {
          include: {
            items: {
              orderBy: {
                displayOrder: 'asc',
              },
            },
          },
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home updated successfully',
      data: updatedHome,
    });
  } catch (error) {
    console.error('UPDATE HOME ERROR:', error);
    next(error);
  }
};


/**
 * GET /api/home/admin
 * Admin - Get complete Home data
 * Includes inactive sections and items
 */
const getAdminHome = async (req, res, next) => {
  try {
    const homeSettings = await prisma.homeSettings.findFirst({
      include: {
        sections: {
          include: {
            items: {
              orderBy: {
                displayOrder: 'asc',
              },
            },
          },
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    });

    if (!homeSettings) {
      return res.status(200).json({
        success: true,
        message: 'Home data fetched successfully',
        data: {
          greeting: null,
          sections: [],
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Home data fetched successfully',
      data: homeSettings,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * PUT /api/home/settings
 * Admin - Update Home greeting
 */
const updateHomeSettings = async (req, res, next) => {
  try {
    const { greeting } = req.body;

    let homeSettings = await prisma.homeSettings.findFirst();

    if (!homeSettings) {
      homeSettings = await prisma.homeSettings.create({
        data: {
          greeting: greeting || null,
        },
      });
    } else {
      homeSettings = await prisma.homeSettings.update({
        where: {
          id: homeSettings.id,
        },
        data: {
          greeting:
            greeting !== undefined
              ? greeting || null
              : homeSettings.greeting,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Home settings updated successfully',
      data: homeSettings,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * POST /api/home/sections
 * Admin - Create Home section
 */
const createHomeSection = async (req, res, next) => {
  try {
    const {
      title,
      subtitle,
      status,
      displayOrder,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Section title is required',
      });
    }

    let homeSettings = await prisma.homeSettings.findFirst();

    if (!homeSettings) {
      homeSettings = await prisma.homeSettings.create({
        data: {},
      });
    }

    const section = await prisma.homeSection.create({
      data: {
        homeSettingsId: homeSettings.id,

        title: title.trim(),

        subtitle: subtitle || null,

        status:
          status !== undefined
            ? Boolean(status)
            : true,

        displayOrder:
          displayOrder !== undefined
            ? Number(displayOrder)
            : 0,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Home section created successfully',
      data: section,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * PUT /api/home/sections/:id
 * Admin - Update Home section
 */
const updateHomeSection = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid section ID',
      });
    }

    const existingSection = await prisma.homeSection.findUnique({
      where: {
        id,
      },
    });

    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: 'Home section not found',
      });
    }

    const {
      title,
      subtitle,
      status,
      displayOrder,
    } = req.body;

    const section = await prisma.homeSection.update({
      where: {
        id,
      },
      data: {
        title:
          title !== undefined
            ? title.trim()
            : existingSection.title,

        subtitle:
          subtitle !== undefined
            ? subtitle || null
            : existingSection.subtitle,

        status:
          status !== undefined
            ? Boolean(status)
            : existingSection.status,

        displayOrder:
          displayOrder !== undefined
            ? Number(displayOrder)
            : existingSection.displayOrder,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home section updated successfully',
      data: section,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * PATCH /api/home/sections/:id/status
 * Admin - Enable / Disable Home section
 */
const updateHomeSectionStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid section ID',
      });
    }

    const existingSection = await prisma.homeSection.findUnique({
      where: {
        id,
      },
    });

    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: 'Home section not found',
      });
    }

    const section = await prisma.homeSection.update({
      where: {
        id,
      },
      data: {
        status: !existingSection.status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home section status updated successfully',
      data: section,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * DELETE /api/home/sections/:id
 * Admin - Delete Home section
 */
const deleteHomeSection = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid section ID',
      });
    }

    const existingSection = await prisma.homeSection.findUnique({
      where: {
        id,
      },
    });

    if (!existingSection) {
      return res.status(404).json({
        success: false,
        message: 'Home section not found',
      });
    }

    await prisma.homeSection.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home section deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


/**
 * POST /api/home/sections/:sectionId/items
 * Admin - Create Home item
 */
const createHomeItem = async (req, res, next) => {
  try {
    const sectionId = Number(req.params.sectionId);

    if (!sectionId || Number.isNaN(sectionId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid section ID',
      });
    }

    const section = await prisma.homeSection.findUnique({
      where: {
        id: sectionId,
      },
    });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Home section not found',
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

    const item = await prisma.homeItem.create({
      data: {
        homeSectionId: sectionId,

        title: title.trim(),

        subtitle: subtitle || null,

        description: description || null,

        image: image || null,

        icon: icon || null,

        linkType: linkType || null,

        linkId:
          linkId === undefined ||
          linkId === null ||
          linkId === ''
            ? null
            : Number(linkId),

        status:
          status !== undefined
            ? Boolean(status)
            : true,

        displayOrder:
          displayOrder !== undefined
            ? Number(displayOrder)
            : 0,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Home item created successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * PUT /api/home/items/:id
 * Admin - Update Home item
 */
const updateHomeItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID',
      });
    }

    const existingItem = await prisma.homeItem.findUnique({
      where: {
        id,
      },
    });

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: 'Home item not found',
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

    const item = await prisma.homeItem.update({
      where: {
        id,
      },
      data: {
        title:
          title !== undefined
            ? title.trim()
            : existingItem.title,

        subtitle:
          subtitle !== undefined
            ? subtitle || null
            : existingItem.subtitle,

        description:
          description !== undefined
            ? description || null
            : existingItem.description,

        image:
          image !== undefined
            ? image || null
            : existingItem.image,

        icon:
          icon !== undefined
            ? icon || null
            : existingItem.icon,

        linkType:
          linkType !== undefined
            ? linkType || null
            : existingItem.linkType,

        linkId:
          linkId !== undefined
            ? linkId === null || linkId === ''
              ? null
              : Number(linkId)
            : existingItem.linkId,

        status:
          status !== undefined
            ? Boolean(status)
            : existingItem.status,

        displayOrder:
          displayOrder !== undefined
            ? Number(displayOrder)
            : existingItem.displayOrder,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home item updated successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * PATCH /api/home/items/:id/status
 * Admin - Enable / Disable Home item
 */
const updateHomeItemStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID',
      });
    }

    const existingItem = await prisma.homeItem.findUnique({
      where: {
        id,
      },
    });

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: 'Home item not found',
      });
    }

    const item = await prisma.homeItem.update({
      where: {
        id,
      },
      data: {
        status: !existingItem.status,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home item status updated successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};


/**
 * DELETE /api/home/items/:id
 * Admin - Delete Home item
 */
const deleteHomeItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!id || Number.isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID',
      });
    }

    const existingItem = await prisma.homeItem.findUnique({
      where: {
        id,
      },
    });

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: 'Home item not found',
      });
    }

    await prisma.homeItem.delete({
      where: {
        id,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Home item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};


/**
 * Export all Home controllers
 */
module.exports = {
  // Existing Home APIs
  getHome,
  updateHome,

  // Admin Home APIs
  getAdminHome,
  updateHomeSettings,

  // Section APIs
  createHomeSection,
  updateHomeSection,
  updateHomeSectionStatus,
  deleteHomeSection,

  // Item APIs
  createHomeItem,
  updateHomeItem,
  updateHomeItemStatus,
  deleteHomeItem,
};