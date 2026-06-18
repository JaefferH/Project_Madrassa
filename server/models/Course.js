const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  schedule: { type: String, default: '' },
  classroom: { type: String, default: '' },
  teacherId: { type: String, default: '' },
  term: { type: String, default: 'Summer 2026' },
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
