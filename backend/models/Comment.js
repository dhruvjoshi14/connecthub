const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: [true, 'Post ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  comment: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Comment', CommentSchema);
