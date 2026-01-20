const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Token = require('../models/Token');
const { auth, studentAuth } = require('../middleware/auth');

// Generate anonymous token (student only)
router.post('/generate', auth, studentAuth, async (req, res) => {
  try {
    const tokenString = crypto.randomBytes(16).toString('hex');

    const token = new Token({
      token: tokenString,
      studentId: req.user._id
    });

    await token.save();

    res.status(201).json({
      message: 'Token generated successfully',
      token: tokenString
    });
  } catch (error) {
    console.error('Token generation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all tokens for logged-in student
router.get('/my-tokens', auth, studentAuth, async (req, res) => {
  try {
    const tokens = await Token.find({ studentId: req.user._id }).sort({ createdAt: -1 });
    res.json({ tokens });
  } catch (error) {
    console.error('Fetch tokens error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;