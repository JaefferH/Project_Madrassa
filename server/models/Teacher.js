const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  fathersName: { type: String, required: true },
  mothersName: { type: String },
  contact: { type: String, default: '' },
  nationalId: { type: String, required: true },
  baseSalary: { type: Number, required: true },
  telegramChatId: { type: String },
  assignedCourseIds: [{ type: String }],
  username: { type: String, required: true, unique: true },
  password: { type: String, default: 'password123' },
  monthlySalaries: { 
    type: Map, 
    of: new mongoose.Schema({
      status: { type: String, enum: ['Paid', 'Unpaid'], required: true },
      method: { type: String, enum: ['Cash', 'Bank Transfer'] },
      receiptUrl: { type: String }
    }, { _id: false }) 
  }
}, { timestamps: true });

module.exports = mongoose.model('Teacher', teacherSchema);
