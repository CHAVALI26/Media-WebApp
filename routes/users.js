/* 
Handles:
       GET /api/users/:id
       (e.g. /api/users/64af123456abc789def01234)
*/
/* 
-> Finds a user in the database by their MongoDB _id
-> Returns the user’s data excluding the password
*/

const router = require('express').Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Middleware to verify JWT
function auth(req, res, next) {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.API_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
}

// Get current user by id
router.get('/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password'); //  Built-in Mongoose method to find by _id
        if (!user) return res.status(404).json("User not found");
        res.json(user);
    } catch (err) {
        res.status(500).json("Server error");
    }
});

// Update user profile
router.put('/me', auth, async (req, res) => {
    try {
        const updates = req.body;
        const user = await User.findByIdAndUpdate(
            req.user.userId,
            updates,
            { new: true}
         ). select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
/*
it works like :
URL: /api/users/64af123456abc789def01234
Finds user with that _id
Returns user data but hides the password
*/