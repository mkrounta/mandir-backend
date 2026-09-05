const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { successResponse, errorResponse } = require('../utils/response');

// Register User
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return errorResponse(res, "User already exists", 400);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword
            }
        });

        return successResponse(res, "User registered successfully", user);

    } catch (error) {
        return errorResponse(res, error.message);
    }
};

// Login User
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return errorResponse(res, "Invalid email or password", 400);
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return errorResponse(res, "Invalid email or password", 400);
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // Remove password before sending response
        const { password: _, ...userData } = user;

        return successResponse(res, "Login successful", {
            token,
            user: userData,
        });

    } catch (error) {
        return errorResponse(res, error.message);
    }
};

// ======================================
// Get Users
// ======================================
// ======================================
// Get Users - Search + Pagination
// ======================================
exports.getUsers = async (req, res) => {
    try {
        let { page = 1, limit = 10, search = "" } = req.query;

        page = Math.max(Number(page) || 1, 1);
        limit = Math.min(Math.max(Number(limit) || 10, 1), 100);

        const skip = (page - 1) * limit;

        const where = search
            ? {
                OR: [
                    {
                        name: {
                            contains: search,
                            mode: "insensitive",
                        },
                    },
                    {
                        email: {
                            contains: search,
                            mode: "insensitive",
                        },
                    },
                    {
                        phone: {
                            contains: search,
                            mode: "insensitive",
                        },
                    },
                ],
            }
            : {};

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    image: true,
                    status: true,
                    createdAt: true,
                },
                orderBy: {
                    id: "desc",
                },
                skip,
                take: limit,
            }),

            prisma.user.count({
                where,
            }),
        ]);

        return successResponse(
            res,
            "Users fetched successfully",
            {
                users,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            }
        );

    } catch (error) {
        console.error("getUsers error:", error);

        return errorResponse(
            res,
            error.message
        );
    }
};

// ======================================
// Enable / Disable User
// ======================================
exports.updateUserStatus = async (req, res) => {
    try {

        const { id } = req.params;
        const { status } = req.body;

        const existing = await prisma.user.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!existing) {
            return errorResponse(res, "User not found", 404);
        }

        const user = await prisma.user.update({
            where: {
                id: Number(id),
            },
            data: {
                status,
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                image: true,
                status: true,
                createdAt: true,
            },
        });

        return successResponse(
            res,
            `User ${status ? "enabled" : "disabled"} successfully`,
            user
        );

    } catch (error) {

        return errorResponse(res, error.message);

    }
};


// update user
exports.updateUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const { name, email, phone, image, status } = req.body;

    // Check user exists
    const existingUser = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Email validation
    if (email !== undefined && email !== null && email.trim() !== "") {
      const emailExists = await prisma.user.findFirst({
        where: {
          email: email.trim(),
          NOT: {
            id: userId,
          },
        },
      });

      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: "Email already exists",
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        ...(name !== undefined && {
          name: name?.trim() || null,
        }),

        ...(email !== undefined && {
          email: email?.trim(),
        }),

        ...(phone !== undefined && {
          phone: phone?.trim() || null,
        }),

        ...(image !== undefined && {
          image: image || null,
        }),

        ...(status !== undefined && {
          status: Boolean(status),
        }),
      },

      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        image: true,
        status: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("updateUser error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};