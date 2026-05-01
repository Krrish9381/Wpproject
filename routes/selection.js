const express = require('express');
const router  = express.Router();
const db      = require('../db');

// ── GET all selection records ──
router.get('/', async (req, res) => {
  try {
    const { finalStatus, offerStatus } = req.query;
    let query = {};
    if (finalStatus) query.finalStatus = finalStatus;
    if (offerStatus) query.offerStatus = offerStatus;

    const records = await db.selections.findAsync(query).sort({ rank: 1 });
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET single record ──
router.get('/:id', async (req, res) => {
  try {
    const sel = await db.selections.findOneAsync({ _id: req.params.id });
    if (!sel) return res.status(404).json({ success: false, error: 'Selection not found' });
    res.json({ success: true, data: sel });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST create selection record ──
router.post('/', async (req, res) => {
  try {
    const { candidateId, totalScore, rank, finalStatus, offerStatus, offerDate, offerDeadline, decidedBy, selectionComments } = req.body;
    if (!candidateId) return res.status(400).json({ success: false, error: 'candidateId is required' });

    const candidate = await db.candidates.findOneAsync({ _id: candidateId });
    if (!candidate) return res.status(404).json({ success: false, error: 'Candidate not found' });

    // Check duplicate
    const existing = await db.selections.findOneAsync({ candidateId });
    if (existing) return res.status(400).json({ success: false, error: 'Selection record already exists for this candidate' });

    const doc = {
      candidateId,
      candidateName:     candidate.name,
      rollNo:            candidate.rollNo,
      department:        candidate.department,
      applyingFor:       candidate.applyingFor,
      totalScore:        totalScore ? parseFloat(totalScore) : 0,
      rank:              rank ? parseInt(rank) : null,
      finalStatus:       finalStatus || 'Pending',
      offerStatus:       offerStatus || 'Not Issued',
      offerDate:         offerDate    ? new Date(offerDate)    : null,
      offerDeadline:     offerDeadline ? new Date(offerDeadline) : null,
      decidedBy:         decidedBy || '',
      selectionComments: selectionComments || '',
      decidedAt:         new Date(),
      updatedAt:         new Date(),
    };
    const selection = await db.selections.insertAsync(doc);
    res.status(201).json({ success: true, data: selection });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PUT update selection ──
router.put('/:id', async (req, res) => {
  try {
    const { totalScore, rank, finalStatus, offerStatus, offerDate, offerDeadline, decidedBy, selectionComments } = req.body;
    await db.selections.updateAsync(
      { _id: req.params.id },
      { $set: {
        totalScore:        totalScore ? parseFloat(totalScore) : 0,
        rank:              rank ? parseInt(rank) : null,
        finalStatus:       finalStatus || 'Pending',
        offerStatus:       offerStatus || 'Not Issued',
        offerDate:         offerDate    ? new Date(offerDate)    : null,
        offerDeadline:     offerDeadline ? new Date(offerDeadline) : null,
        decidedBy:         decidedBy || '',
        selectionComments: selectionComments || '',
        updatedAt:         new Date(),
      }},
      {}
    );
    const sel = await db.selections.findOneAsync({ _id: req.params.id });
    res.json({ success: true, data: sel });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── PATCH offer status ──
router.patch('/:id/offer', async (req, res) => {
  try {
    const { offerStatus, offerDate, offerDeadline } = req.body;
    await db.selections.updateAsync(
      { _id: req.params.id },
      { $set: {
        offerStatus,
        offerDate:     offerDate    ? new Date(offerDate)    : null,
        offerDeadline: offerDeadline ? new Date(offerDeadline) : null,
        updatedAt:     new Date(),
      }},
      {}
    );
    const sel = await db.selections.findOneAsync({ _id: req.params.id });
    res.json({ success: true, data: sel });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── DELETE ──
router.delete('/:id', async (req, res) => {
  try {
    await db.selections.removeAsync({ _id: req.params.id }, {});
    res.json({ success: true, message: 'Selection record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
