const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @desc    Add a comment to a post
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { postId, comment } = req.body;

    // Validate fields
    if (!postId || !comment) {
      return res.status(400).json({ message: 'Post ID and comment content are required' });
    }

    // Verify post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Create comment
    const newComment = await Comment.create({
      postId,
      userId: req.user.id,
      comment
    });

    // Populate user info for the response
    const populated = await Comment.findById(newComment._id).populate('userId', 'name');

    res.status(201).json({
      id: populated._id.toString(),
      authorName: populated.userId.name,
      text: populated.comment,
      postId: populated.postId,
      createdAt: populated.createdAt
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating comment' });
  }
};

// @desc    Get comments for a specific post
// @route   GET /api/comments/:postId
// @access  Public
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ postId: req.params.postId })
      .populate('userId', 'name')
      .sort({ createdAt: 1 });

    const formattedComments = comments.map(c => ({
      id: c._id.toString(),
      authorName: c.userId ? c.userId.name : 'Unknown User',
      text: c.comment,
      createdAt: c.createdAt
    }));

    res.status(200).json(formattedComments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving comments' });
  }
};

module.exports = {
  addComment,
  getComments
};
