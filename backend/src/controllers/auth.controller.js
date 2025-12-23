const User = require('../models/user.model');
const Account = require('../models/account.model');
const { generateToken } = require('../utils/jwt.util');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

/**
 * List users with their account numbers (for frontend mapping)
 */
exports.getAllUsers = async (req, res, next) => {
    try {
        // Fetch accounts and join to users
        const accounts = await Account.findAll({ attributes: ['account_number', 'user_id'] });

        const results = await Promise.all(accounts.map(async (acc) => {
            const user = await User.findByPk(acc.user_id, { attributes: ['id', 'username', 'full_name', 'email'] });
            return {
                account_number: acc.account_number,
                user_id: acc.user_id,
                username: user ? user.username : null,
                full_name: user ? user.full_name : null,
                email: user ? user.email : null
            };
        }));

        res.json({ success: true, data: results });
    } catch (error) {
        next(error);
    }
};

/**
 * Register a new user
 */
exports.register = async (req, res, next) => {
    try {
        const { username, email, password, full_name } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            where: {
                [Op.or]: [
                    { email: email },
                    { username: username }
                ]
            }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password_hash: password, // Will be hashed by model hook
            full_name
        });

        // Create account for user
        const account = await Account.create({
            user_id: user.id,
            account_number: `ACC${Date.now()}${Math.floor(Math.random() * 1000)}`.substring(0, 15),
            balance: 1000.00, // Initial balance for testing
            currency: 'USD'
        });

        // Generate JWT token
        const token = generateToken(user.id);

        // Prepare response
        const userResponse = user.toSafeObject();
        userResponse.account = {
            account_number: account.account_number,
            balance: account.balance,
            currency: account.currency
        };

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token: token,
            user: userResponse
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Login user
 */
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!user.is_active) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Get user's account
        const account = await Account.findOne({ where: { user_id: user.id } });

        // Generate JWT token
        const token = generateToken(user.id);

        // Prepare response
        const userResponse = user.toSafeObject();
        userResponse.account = {
            account_number: account.account_number,
            balance: account.balance,
            currency: account.currency
        };

        res.json({
            success: true,
            message: 'Login successful',
            token: token,
            user: userResponse
        });

    } catch (error) {
        next(error);
    }
};

/**
 * Get current user profile
 */
exports.getProfile = async (req, res, next) => {
    try {
        const user = req.user;
        const account = await Account.findOne({ where: { user_id: user.id } });

        const userResponse = user.toJSON();
        userResponse.account = {
            account_number: account.account_number,
            balance: account.balance,
            currency: account.currency
        };

        res.json({
            success: true,
            user: userResponse
        });

    } catch (error) {
        next(error);
    }
};