const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true
  },
  candidateName: { type: String },
  rollNo: { type: String },
  type: {
    type: String,
    enum: ['Written Test', 'Aptitude Test', 'Technical Interview', 'HR Interview', 'Group Discussion', 'Other'],
    required: true
  },
  round: { type: Number, default: 1 },
  marksObtained: { type: Number },
  totalMarks: { type: Number },
  percentage: { type: Number },
  grade: {
    type: String,
    enum: ['A+', 'A', 'B', 'C', 'D', 'F', 'Pass', 'Fail', 'N/A'],
    default: 'N/A'
  },
  remarks: { type: String, trim: true },
  conductedBy: { type: String, trim: true },
  conductedOn: { type: Date, default: Date.now },
  uploadedAt: { type: Date, default: Date.now }
});

// Auto-compute percentage before save
testResultSchema.pre('save', function(next) {
  if (this.marksObtained != null && this.totalMarks != null && this.totalMarks > 0) {
    this.percentage = parseFloat(((this.marksObtained / this.totalMarks) * 100).toFixed(2));
  }
  next();
});

module.exports = mongoose.model('TestResult', testResultSchema);
