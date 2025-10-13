const express = require('express');
const upload = require('../uploads/middleware/upload');

const router = express.Router();

// Profile Picture Upload
router.post('/profile', upload.single('file'), (req, res) => {
  res.status(200).json({ url: `/uploads/${req.file.filename}` });
});

// Post Image Upload
router.post('/post', upload.single('file'), (req, res) => {
  res.status(200).json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;