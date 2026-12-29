
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");


// Register user
const registerUser = async (req, res, next) => {
    try {
        const {
            name,
            email,
            password,
            studentId
        } = req.body;

        // Validate required fields
        if ([name, email, password, studentId].some(
            value => typeof value !== "string" || !value.trim()
        )) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Validate email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        // Validate password
        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must be at least 8 characters and at most 72 bytes"
            });
        }

        // Check existing email
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Check existing student ID
        const existingStudent = await User.findOne({
            studentId: studentId.trim()
        });

        if (existingStudent) {
            return res.status(409).json({
                message: "Student ID already registered"
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(
            password,
            salt
        );

        // Create user
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            studentId: studentId.trim()
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",

            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                studentId: user.studentId,
                role: user.role
            },

            token: generateToken(user._id)
        });

    } catch (error) {
        next(error);
    }
};


// Login user
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find user with password
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.status(200).json({
            success: true,
            message: "Login successful",

            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                studentId: user.studentId,
                role: user.role
            },

            token: generateToken(user._id)
        });

    } catch (error) {
        next(error);
    }
};


// Get logged-in user profile
const getProfile = async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
};


module.exports = {
    registerUser,
    loginUser,
    getProfile
};
