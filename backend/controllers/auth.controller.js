const jwt = require('jsonwebtoken');
// const User = require('../models/user.model'); // Uncomment when DB is ready

// Mock DB for auth
const users = [];

exports.signup = async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;
        // Mock logic
        const existingUser = users.find(u => u.email === email || u.phone === phone);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }
        
        const newUser = {
            id: Date.now().toString(),
            fullName,
            email,
            phone,
            password, // In real app, hash this
            balance: 50000,
            upiPin: null
        };
        users.push(newUser);

        const token = jwt.sign({ userId: newUser.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            token,
            user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email, balance: newUser.balance }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Signup failed', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { identifier, password } = req.body;
        // Mock logic
        const user = users.find(u => (u.email === identifier || u.phone === identifier) && u.password === password);
        
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: { id: user.id, fullName: user.fullName, email: user.email, balance: user.balance }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Login failed', error: error.message });
    }
};

exports.setupUpi = async (req, res) => {
    try {
        const { pin } = req.body;
        const userId = req.userData.userId;
        
        const user = users.find(u => u.id === userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        
        user.upiPin = pin; // In real app, hash this
        
        res.status(200).json({ success: true, message: 'UPI PIN set successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to set UPI PIN', error: error.message });
    }
};
