const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// Helper to format a post for the frontend
const formatPost = async (post) => {
  // Find comments for this post
  const comments = await Comment.find({ postId: post._id })
    .populate('userId', 'name')
    .sort({ createdAt: 1 });

  const formattedComments = comments.map(c => ({
    id: c._id,
    authorName: c.userId ? c.userId.name : 'Unknown User',
    text: c.comment
  }));

  return {
    id: post._id.toString(),
    authorId: post.userId._id.toString(),
    authorName: post.userId.name,
    content: post.content,
    date: post.createdAt.toLocaleString(),
    likes: post.likes.length,
    likedBy: post.likes.map(id => id.toString()),
    comments: formattedComments
  };
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Post content cannot be empty' });
    }

    const post = await Post.create({
      userId: req.user.id,
      content
    });

    // Populate user info for response formatting
    const populatedPost = await Post.findById(post._id).populate('userId', 'name');
    const formatted = await formatPost(populatedPost);

    res.status(201).json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating post' });
  }
};

// @desc    Get all posts
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    const formattedPosts = await Promise.all(posts.map(post => formatPost(post)));

    res.status(200).json(formattedPosts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving posts' });
  }
};

// @desc    Get a single post by ID
// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('userId', 'name');
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const formatted = await formatPost(post);
    res.status(200).json(formatted);
  } catch (error) {
    console.error(error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Post not found' });
    }
    res.status(500).json({ message: 'Server error retrieving post' });
  }
};

// @desc    Delete a user's own post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if the post belongs to the authenticated user
    if (post.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. You can only delete your own posts' });
    }

    await Post.deleteOne({ _id: post._id });
    // Also delete associated comments
    await Comment.deleteMany({ postId: post._id });

    res.status(200).json({ message: 'Post and associated comments deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting post' });
  }
};

// @desc    Like a post
// @route   POST /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user has already liked the post
    if (post.likes.includes(req.user.id)) {
      return res.status(400).json({ message: 'Post already liked by this user' });
    }

    post.likes.push(req.user.id);
    await post.save();

    res.status(200).json({
      likesCount: post.likes.length,
      likedBy: post.likes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error liking post' });
  }
};

// @desc    Unlike a post
// @route   POST /api/posts/:id/unlike
// @access  Private
const unlikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user has liked the post
    const index = post.likes.indexOf(req.user.id);
    if (index === -1) {
      return res.status(400).json({ message: 'Post not liked by this user' });
    }

    post.likes.splice(index, 1);
    await post.save();

    res.status(200).json({
      likesCount: post.likes.length,
      likedBy: post.likes
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error unliking post' });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  deletePost,
  likePost,
  unlikePost
};
