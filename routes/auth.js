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
        if (existingUser) return res.status(400).json("User already exists");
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

        //Find User
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json("User not found");
        // Check Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json("Invalid credentials");

        // Generate token
        const token = jwt.sign({ id: user._id }, process.env.API_KEY, { expiresIn: '1d' });

        res.json({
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


/* const router = require('express').Router();
import User, { findOne } from '../models/User';
import { hash, compare } from 'bcryptjs';

// Register
router.post('/register', async (req, res) => {
    try {
        const hashedPassword = await hash(req.body.password, 10);
        const newUser = new User({
            username: req.body.username,
            email: req.body.email,
            password: hashedPassword
        });
        const savedUser = await newUser.save();
        res.status(201).json(savedUser);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const user = await findOne({ email: req.body.email });
        if (!user) return res.status(400).json("User not found");
        
        const isMatch = await compare(req.body.password, user.password);
        if (!isMatch) return res.status(400).json("Invalid credentials");
        
        res.json({ _id: user._id, username: user.username, email: user.email });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default router;
*/