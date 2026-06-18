const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  courseId: { type: String, required: true },
  scores: {
    quiz1: { type: Number, default: 0 },
    quiz2: { type: Number, default: 0 },
    midExam: { type: Number, default: 0 },
    finalExam: { type: Number, default: 0 }
  },
  totalScore: { type: Number, default: 0 },
  comments: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Grade', gradeSchema);
