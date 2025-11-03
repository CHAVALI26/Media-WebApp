const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
router.post('/register', async (req, res) => {

    try {
        const { username, email, password } = req.body;
        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json("Email already exists");

        // Check if username already exists
        const cUserName = await User.findOne({username});
        if (cUserName) {
            return res.status(400).json('Username already exists');
        }
        
        // hashing password
        const hashedPassword = await bcrypt.hash(password, 10);
        // create user
        const newUser = new User({
            username: username,
            email: email,
            password: hashedPassword
        });
        await newUser.save();
        res.status(201).json("User registered successfully");
    } catch (err) {
        res.status(500).json(err.message);
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check valid email
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json("User not found");
        
        // Check Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json("Invalid credentials");

        // Generate token
        const token = jwt.sign({ id: user._id }, process.env.API_KEY, { expiresIn: '1d' });

        res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (err) {
        res.status(500).json(err.message);
    }
});

module.exports = router;