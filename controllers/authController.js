import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

// Generate JWT Token
const generateToken = (id, role, expiresIn = '7d') => {
    return jwt.sign({id, role}, process.env.JWT_SECRET, {expiresIn});
};

// Admin Login
export const adminLogin = async (req, res) => {
    const {username, password} = req.body;

    try {
        // Find the admin in the `users` collection by username and role
        const admin = await User.findOne({username, role: 'admin'});
        if (!admin) {
            return res.status(404).json({error: 'Admin not found'});
        }

        // Check the password
        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
            return res.status(401).json({error: 'Invalid credentials'});
        }

        // Generate JWT
        const token = generateToken(admin._id, 'admin', '7d');

        res.status(200).json({token});
    } catch (error) {
        console.error('Error logging in admin:', error);
        res.status(500).json({error: 'Server error'});
    }
};
