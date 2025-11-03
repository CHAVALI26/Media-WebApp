const router = require('express').Router();
const Post = require('../models/Post');
const auth = require('../routes/auth');
const User = require('../models/User');
const fs = require('fs');

// create an image post
router.post('/', async (req, res) => {
  // check if the image is a url or a file
  let checkUrl = req.body.img.split("https");
  let isUrl = false;

  // if the image is a url, set isUrl to true
  if (checkUrl[0].length < 1) {
    isUrl = true;
  }
  
  // encode image to base64
  function base64_encode(file) {
    return "data:image/jpeg;base64,"+fs.readFileSync(file, 'base64');
  }
  // get the base64 string
  var base64str = req.body.img;
  // if the image is a file, encode it to base64
  if (!isUrl) {
    base64str = base64_encode(`/usercode/image_sharing_app/api/public/images/${req.body.img}`);
  }
  // create a new post
  const newPost = new Post({
    userId: req.body.userId,
    desc: req.body.desc,
    img: base64str,
  });
  
  try {
    const savedPost = await newPost.save();
    res.status(200).json(savedPost);
  } catch (err) {
    res.status(500).json(err);
  }
});

// get a single image post
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    res.status(200).json(post);
  } catch (err) {
    res.status(500).json(err);
  }
});


// get all posts of a user
router.get('/profile/:username', async (req, res) => {
  try {
    const user = await User.findOne({username: req.params.username});
    const posts = await Post.find({userId: user._id});
    res.status(200).json(posts);
  } catch (err) {
    res.status(500).json(err);
  }
});

// get timeline posts
router.get('/timeline/:userId', async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.userId);
    const userPosts = await Post.find({userId: currentUser._id});
    const followedUserPosts = await Promise.all(
      currentUser.followings.map((followingId) => {
        return Post.find({userId: followingId});
      })
    );
    res.status(200).json(userPosts.concat(...followedUserPosts));
  } catch (err) {
    res.status(500).json(err);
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

