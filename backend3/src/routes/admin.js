const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const User = require('../models/User');
const Event = require('../models/Event').default || require('../models/Event');
const Internship = require('../models/Internship').default || require('../models/Internship');
const Startup = require('../models/Startup').default || require('../models/Startup');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { sendWelcomeEmailNoPassword } = require('../services/emailService');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

// Protected Admin Stats & Dashboard Overview
router.get('/dashboard', requireAuth, requireRole(['admin']), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAlumni = await User.countDocuments({ role: 'alumni' });
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalEvents = await Event.countDocuments();
    const totalOpportunities = await Internship.countDocuments();
    const totalStartups = await Startup.countDocuments();

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalAlumni,
        totalStudents,
        totalEvents,
        totalOpportunities,
        totalStartups
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch admin stats', error: err.message });
  }
});

// CSV Import
router.post('/import-csv', requireAuth, requireRole(['admin']), upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No CSV file uploaded' });
  }
  const results = [];
  const created = [];
  const skipped = [];
  const failed = [];
  const filePath = req.file.path;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;
  
  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => results.push(row))
    .on('end', async () => {
      for (const row of results) {
        try {
          const emailLower = (row.email || '').toLowerCase().trim();
          if (!emailRegex.test(emailLower)) {
            failed.push(row.email);
            continue;
          }
          const exists = await User.findOne({ email: emailLower });
          if (exists) {
            skipped.push(row.email);
            continue;
          }
          const user = new User({
            name: row.name || 'Alumni User',
            email: emailLower,
            department: row.department || 'General',
            batch: row.batch || '2020',
            passwordHash: null,
            temporaryPassword: null,
            temporaryPasswordExpires: null,
            isActive: true,
            isProfileComplete: false,
            role: 'alumni',
          });
          
          await user.save();
          await sendWelcomeEmailNoPassword(row.email, row.name);
          created.push(row.email);
        } catch (err) {
          console.error(`Error importing ${row.email}:`, err);
          failed.push(row.email);
        }
      }
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      res.json({ success: true, created, skipped, failed });
    });
});

module.exports = router;
