const express = require('express');
const router  = express.Router();
const db      = require('../db');

// ── GET all results (with optional filters) ──
router.get('/', async (req, res) => {
  try {
    const { candidateId, type, round } = req.query;
    let query = {};
    if (candidateId) query.candidateId = candidateId;
    if (type)        query.type = type;
    if (round)       query.round = parseInt(round);

    const results = await db.results.findAsync(query).sort({ uploadedAt: -1 });
    res.json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST add result ──
router.post('/', async (req, res) => {
  try {
    const { candidateId, type, round, marksObtained, totalMarks, grade, conductedBy, conductedOn, remarks } = req.body;
    if (!candidateId) return res.status(400).json({ success: false, error: 'candidateId is required' });

    // Lookup candidate name/roll
    const candidate = await db.candidates.findOneAsync({ _id: candidateId });
    if (!candidate) return res.status(404).json({ success: false, error: 'Candidate not found' });

    // Auto-compute percentage
    const mo  = marksObtained != null ? parseFloat(marksObtained) : null;
    const tot = totalMarks    != null ? parseFloat(totalMarks)    : null;
    const pct = (mo != null && tot != null && tot > 0) ? parseFloat(((mo / tot) * 100).toFixed(2)) : null;

    const doc = {
      candidateId,
      candidateName: candidate.name,
      rollNo:        candidate.rollNo,
      type:          type || 'Written Test',
      round:         parseInt(round) || 1,
      marksObtained: mo,
      totalMarks:    tot,
      percentage:    pct,
      grade:         grade || 'N/A',
      conductedBy:   conductedBy || '',
      conductedOn:   conductedOn ? new Date(conductedOn) : new Date(),
      remarks:       remarks || '',
      uploadedAt:    new Date(),
    };
    const result = await db.results.insertAsync(doc);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT update result ──
router.put('/:id', async (req, res) => {
  try {
    const { type, round, marksObtained, totalMarks, grade, conductedBy, conductedOn, remarks } = req.body;
    const mo  = marksObtained != null ? parseFloat(marksObtained) : null;
    const tot = totalMarks    != null ? parseFloat(totalMarks)    : null;
    const pct = (mo != null && tot != null && tot > 0) ? parseFloat(((mo / tot) * 100).toFixed(2)) : null;

    await db.results.updateAsync(
      { _id: req.params.id },
      { $set: { type, round: parseInt(round) || 1, marksObtained: mo, totalMarks: tot, percentage: pct, grade: grade || 'N/A', conductedBy: conductedBy || '', conductedOn: conductedOn ? new Date(conductedOn) : new Date(), remarks: remarks || '' } },
      {}
    );
    const result = await db.results.findOneAsync({ _id: req.params.id });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── DELETE result ──
router.delete('/:id', async (req, res) => {
  try {
    await db.results.removeAsync({ _id: req.params.id }, {});
    res.json({ success: true, message: 'Result deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
