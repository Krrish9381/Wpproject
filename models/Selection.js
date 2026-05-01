const mongoose = require('mongoose');

const selectionSchema = new mongoose.Schema({
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
    unique: true
  },
  candidateName: { type: String },
  rollNo: { type: String },
  department: { type: String },
  applyingFor: { type: String },
  totalScore: { type: Number, default: 0 },
  rank: { type: Number },
  finalStatus: {
    type: String,
    enum: ['Pending', 'Selected', 'Rejected', 'Waitlisted'],
    default: 'Pending'
  },
  offerStatus: {
    type: String,
    enum: ['Not Issued', 'Offer Sent', 'Offer Accepted', 'Offer Declined', 'Offer Revoked'],
    default: 'Not Issued'
  },
  offerDate: { type: Date },
  offerDeadline: { type: Date },
  offerLetter: { type: String },   // file path or reference
  selectionComments: { type: String, trim: true },
  decidedBy: { type: String, trim: true },
  decidedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

selectionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Selection', selectionSchema);
