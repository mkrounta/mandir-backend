const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { successResponse } = require('../utils/response');

// Register Admin
exports.registerAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingAdmin = await prisma.admin.findUnique({
            where: { email }
        });

        if (existingAdmin) {
            return res.status(400).json({
                success: false,
                message: "Admin already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await prisma.admin.create({
            data: {
                name,
                email,
                password: hashedPassword
            }
        });

        return successResponse(
            res,
            "Admin registered successfully",
            {
                id: admin.id,
                name: admin.name,
                email: admin.email
            }
        );

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Login Admin
exports.loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT_SECRET is not configured"
            });
        }

        const admin = await prisma.admin.findUnique({
            where: { email }
        });

        if (!admin) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                email: admin.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return successResponse(
            res,
            "Login successful",
            {
                token,
                admin: {
                    id: admin.id,
                    name: admin.name,
                    email: admin.email
                }
            }
        );

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};