const User = require('../models/User');

// @desc    Follow a user
// @route   POST /api/follow/:userId
// @access  Private
const followUser = async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const currentUserId = req.user.id;

    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Add target to following list of current user
    if (!currentUser.following.includes(targetUserId)) {
      currentUser.following.push(targetUserId);
      await currentUser.save();
    }

    // Add current user to followers list of target user
    if (!targetUser.followers.includes(currentUserId)) {
      targetUser.followers.push(currentUserId);
      await targetUser.save();
    }

    res.status(200).json({
      message: `Successfully followed ${targetUser.name}`,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during follow operation' });
  }
};

// @desc    Unfollow a user
// @route   POST /api/unfollow/:userId
// @access  Private
const unfollowUser = async (req, res) => {
  try {
    const targetUserId = req.params.userId;
    const currentUserId = req.user.id;

    const targetUser = await User.findById(targetUserId);
    const currentUser = await User.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove target from following list of current user
    const followingIndex = currentUser.following.indexOf(targetUserId);
    if (followingIndex !== -1) {
      currentUser.following.splice(followingIndex, 1);
      await currentUser.save();
    }

    // Remove current user from followers list of target user
    const followersIndex = targetUser.followers.indexOf(currentUserId);
    if (followersIndex !== -1) {
      targetUser.followers.splice(followersIndex, 1);
      await targetUser.save();
    }

    res.status(200).json({
      message: `Successfully unfollowed ${targetUser.name}`,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during unfollow operation' });
  }
};

module.exports = {
  followUser,
  unfollowUser
};
