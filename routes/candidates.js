const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const db      = require('../db');

// Multer for resume uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/'),
  filename:    (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ── GET all candidates (with optional filters) ──
router.get('/', async (req, res) => {
  try {
    const { status, department, search } = req.query;
    let query = {};
    if (status)     query.status = status;
    if (department) query.department = department;
    if (search) {
      const rx = new RegExp(search, 'i');
      query.$or = [{ name: rx }, { rollNo: rx }, { email: rx }];
    }
    const candidates = await db.candidates.findAsync(query).sort({ appliedDate: -1 });
    res.json({ success: true, data: candidates });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET single candidate ──
router.get('/:id', async (req, res) => {
  try {
    const candidate = await db.candidates.findOneAsync({ _id: req.params.id });
    if (!candidate) return res.status(404).json({ success: false, error: 'Candidate not found' });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST create candidate ──
router.post('/', upload.single('resume'), async (req, res) => {
  try {
    const { name, rollNo, email, phone, department, cgpa, applyingFor, status, shortlistReason, rejectReason } = req.body;
    if (!name || !rollNo || !email) {
      return res.status(400).json({ success: false, error: 'Name, Roll No and Email are required' });
    }
    // Check duplicate rollNo
    const existing = await db.candidates.findOneAsync({ rollNo });
    if (existing) return res.status(400).json({ success: false, error: 'Roll No already exists' });

    const doc = {
      name, rollNo, email,
      phone:           phone || '',
      department:      department || 'CSE',
      cgpa:            cgpa ? parseFloat(cgpa) : null,
      applyingFor:     applyingFor || '',
      status:          status || 'Applied',
      shortlistReason: shortlistReason || '',
      rejectReason:    rejectReason || '',
      resume:          req.file ? req.file.filename : '',
      appliedDate:     new Date(),
      updatedAt:       new Date(),
    };
    const candidate = await db.candidates.insertAsync(doc);
    res.status(201).json({ success: true, data: candidate });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT update candidate ──
router.put('/:id', upload.single('resume'), async (req, res) => {
  try {
    const { name, rollNo, email, phone, department, cgpa, applyingFor, status, shortlistReason, rejectReason } = req.body;
    const update = {
      $set: {
        name, rollNo, email,
        phone:           phone || '',
        department:      department || 'CSE',
        cgpa:            cgpa ? parseFloat(cgpa) : null,
        applyingFor:     applyingFor || '',
        status:          status || 'Applied',
        shortlistReason: shortlistReason || '',
        rejectReason:    rejectReason || '',
        updatedAt:       new Date(),
      }
    };
    if (req.file) update.$set.resume = req.file.filename;
    await db.candidates.updateAsync({ _id: req.params.id }, update, {});
    const candidate = await db.candidates.findOneAsync({ _id: req.params.id });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PATCH status only ──
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, shortlistReason, rejectReason } = req.body;
    await db.candidates.updateAsync(
      { _id: req.params.id },
      { $set: { status, shortlistReason: shortlistReason || '', rejectReason: rejectReason || '', updatedAt: new Date() } },
      {}
    );
    const candidate = await db.candidates.findOneAsync({ _id: req.params.id });
    res.json({ success: true, data: candidate });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── DELETE candidate ──
router.delete('/:id', async (req, res) => {
  try {
    await db.candidates.removeAsync({ _id: req.params.id }, {});
    res.json({ success: true, message: 'Candidate deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
