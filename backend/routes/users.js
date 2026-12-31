const express = require('express');
const router = express.Router();
const multer = require('multer');
const User = require('../models/User');
const { storage } = require('../utils/cloudinary');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email -phone');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const items = await Item.find({ owner: req.params.id, status: 'available' })
      .populate('owner', 'name avatar rating');
    res.json({ user, items });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update profile
router.put('/profile/update', protect, upload.single('avatar'), async (req, res) => {
  try {
    const { name, bio, neighborhood, lat, lng } = req.body;
    const updateData = {};
    if (name?.trim()) updateData.name = name.trim();
    if (bio !== undefined) updateData.bio = bio;
    if (neighborhood !== undefined) updateData.neighborhood = neighborhood;
    if (req.file) updateData.avatar = req.file.path;
    if (lat && lng) {
      updateData.location = { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] };
    }
    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Change password
router.put('/profile/password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: 'Current password incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
