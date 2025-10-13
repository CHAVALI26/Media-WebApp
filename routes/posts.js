/*
const router = require('express').Router();
import Post, { find } from '../models/Post';
import { verify } from 'jsonwebtoken';

// Middleware
const verifyToken = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json("No token, authorization denied");

  try {
    const decoded = verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json("Token is not valid");
  }
};

// Creates a new post
router.post('/', verifyToken, async (req, res) => {
    try {
        // Validation
        if (!req.body.content) {
            return res.status(400).json("Post content is required");
        }

        const newPost = new Post({
            userId: req.user.id,  // user ID from token
            content: req.body.content
        });

        const savedPost = await newPost.save();
        res.status(201).json(savedPost);
    } catch (err) {
        res.status(500).json("Server error");
    }
});

// Get all posts with pagination, sorting, populated username
router.get('/', async (req, res) => {
    try {
        // Pagination
        const page = parseInt(req.query.page) || 1;    // Default page 1
        const limit = parseInt(req.query.limit) || 10; // Default 10 posts per page
        const skip = (page - 1) * limit;

        const posts = await find()
            .sort({ createdAt: -1 }) // newest posts first
            .skip(skip)
            .limit(limit)
            .populate('userId', 'username'); //  includes creator’s username in each post

        res.json(posts);
    } catch (err) {
        res.status(500).json("Server error");
    }
});

export default router;
*/


const router = require('express').Router();
const Post = require('../models/Post');
const jwt = require('jsonwebtoken');
const auth = require('../routes/auth'); // Assuming you have an auth middleware for token verification


// Middleware
const verifyToken = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json("No token, authorization denied");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(400).json("Token is not valid");
  }
};

// Creates a new post
router.post('/', verifyToken, async (req, res) => {
    try {
        // Validation
        const { content, image } = req.body;
        const newPost = new Post({
            userId: req.user.userId,
            content,
            image,
        });
        const savedPost = await newPost.save();
        res.status(201).json(savedPost);
    } catch (err) {
        res.status(500).json("Server error");
    }
});

// Get all posts with pagination, sorting, populated username
router.get('/', async (req, res) => {
    try {
        // Pagination
        const page = parseInt(req.query.page) || 1;    // Default page 1
        const limit = parseInt(req.query.limit) || 10; // Default 10 posts per page
        const skip = (page - 1) * limit;

        const posts = await Post.find()
            .sort({ createdAt: -1 }) // newest posts first
            .skip(skip)
            .limit(limit)
            .populate('userId', 'username'); //  includes creator’s username in each post

        res.json(posts);
    } catch (err) {
        res.status(500).json("Server error");
    }
});

// Get a single post by ID
router.get('/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('userId', 'username avatar');
        if (!post) return res.status(404).json({ message: 'Post not found' });
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update a post
router.put('/:id', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        if (post.userId.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        const updates = req.body;
        Object.assign(post, updates);
        await post.save();
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Delete a post
router.delete('/:id', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });
        if (post.userId.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Unauthorized' });
        }
        await post.deleteOne();
        res.json({ message: 'Post deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;