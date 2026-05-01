const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  rollNo: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, trim: true },
  department: {
    type: String,
    enum: ['CSE', 'ECE', 'CCE', 'MME', 'MnC', 'Other'],
    default: 'CSE'
  },
  cgpa: { type: Number, min: 0, max: 10 },
  applyingFor: { type: String, trim: true },  // Job/role applied for
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Rejected', 'On Hold'],
    default: 'Applied'
  },
  shortlistReason: { type: String, trim: true },
  rejectReason: { type: String, trim: true },
  resume: { type: String },  // file path
  appliedDate: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

candidateSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Candidate', candidateSchema);
