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

// get the user's followed by a particular user
router.get('/followers/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);


    const followingUsers = await Promise.all(
      user.followings.map((following) => {
        return User.findById(following);
      })
    );


    let followingsList = [];
    followingUsers.map((following) => {
      const { _id, username, profilePicture } = following;
      followingsList.push({ _id, username, profilePicture });
    });


    res.status(200).json(followingsList);
  } catch (err) {
    res.status(500).json(err);
  }
});


// follow a user
router.put('/:id/follow', async (req, res) => {
  if (req.body.userId !== req.params.id) {
    try {
      const user = await User.findById(req.params.id);


      const currentUser = await User.findById(req.body.userId);


      if (!user.followers.includes(req.body.userId)) {
        await user.updateOne({ $push: { followers: req.body.userId } });


        await currentUser.updateOne({ $push: { followings: req.params.id } });


        res.status(200).json('user has been followed and added to your following list');
      } else {
        res.status(403).json('you already follow this user');
      }
    } catch (err) {
      res.status(500).json(err);
    }
  } else {
    res.status(403).json('You cant follow yourself');
  }
});


// unfollow a user
router.put('/:id/unfollow', async (req, res) => {
  if (req.body.userId !== req.params.id) {
    try {
      const user = await User.findById(req.params.id);


      const currentUser = await User.findById(req.body.userId);


      if (user.followers.includes(req.body.userId)) {
        await user.updateOne({ $pull: { followers: req.body.userId } });


        await currentUser.updateOne({ $pull: { followings: req.params.id } });


        res.status(200).json('user has been un followed and removed from your following list');
      } else {
        res.status(403).json('You do not follow this user');
      }
    } catch (err) {
      res.status(500).json(err);
    }
  } else {
    res.status(403).json('You cant un follow yourself');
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