const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Token = require('../models/Token');
const { auth, adminAuth } = require('../middleware/auth');
const upload = require('../config/multer');

// Submit anonymous complaint with files
router.post('/submit', upload.array('files', 5), async (req, res) => {
  try {
    const { token, complaint } = req.body;

    if (!token || !complaint) {
      return res.status(400).json({ message: 'Token and complaint are required' });
    }

    const tokenDoc = await Token.findOne({ token, used: false });
    if (!tokenDoc) {
      return res.status(400).json({ message: 'Invalid or already used token' });
    }

    // Process uploaded files
    const files = req.files ? req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path
    })) : [];

    const newComplaint = new Complaint({
      token,
      complaint,
      files
    });

    await newComplaint.save();

    tokenDoc.used = true;
    await tokenDoc.save();

    console.log('Complaint submitted with', files.length, 'files');

    res.status(201).json({
      message: 'Complaint submitted successfully',
      complaintId: newComplaint._id,
      filesUploaded: files.length
    });
  } catch (error) {
    console.error('Submit complaint error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all complaints (admin only)
router.get('/all', auth, adminAuth, async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json({ complaints });
  } catch (error) {
    console.error('Fetch complaints error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send feedback to complaint (admin only)
router.put('/feedback/:id', auth, adminAuth, async (req, res) => {
  try {
    const { feedback, status } = req.body;
    const { id } = req.params;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.feedback = feedback || complaint.feedback;
    complaint.status = status || complaint.status;

    await complaint.save();

    res.json({
      message: 'Feedback sent successfully',
      complaint
    });
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Check complaint status by token (public)
router.get('/status/:token', async (req, res) => {
  try {
    const { token } = req.params;

    const complaint = await Complaint.findOne({ token });
    if (!complaint) {
      return res.status(404).json({ message: 'No complaint found with this token' });
    }

    res.json({
      complaint: complaint.complaint,
      status: complaint.status,
      feedback: complaint.feedback,
      files: complaint.files,
      createdAt: complaint.createdAt
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;