const express = require('express');
const dotenv = require('dotenv');
dotenv.config(); // This loads your environment variables from a .env file into process.env
const cors = require('cors');

const mongoose = require('mongoose');

const app = express();
app.use(express.json()); // This middleware parses incoming JSON payloads in req.body
app.use(cors()); // This allows your API to accept requests from a different domain or port

const uploadRoutes = require('./routes/upload');
app.use('/api/upload', uploadRoutes);
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);
const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);
const postRoutes = require('./routes/posts');
app.use('/api/posts', postRoutes);
app.use('/uploads', express.static('uploads'));


// Start the server
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Server started on port ${PORT}`)))
  .catch((err) => console.error("MongoDB connection error:",err)); // setting up connection with MongoDB