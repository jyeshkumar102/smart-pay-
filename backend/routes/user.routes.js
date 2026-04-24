const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');

// Mock User DB for profile fetching
const users = []; // Should ideally share with auth.controller in a real app or use real DB

router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const userId = req.userData.userId;
        // Mock finding user
        const user = {
            id: userId,
            fullName: 'Current User', // Mock
            email: 'user@example.com',
            balance: 50000,
            hasUpiPin: false
        };
        
        res.status(200).json({ success: true, user });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch profile', error: error.message });
    }
});

module.exports = router;
