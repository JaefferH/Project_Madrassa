const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  fathersName: { type: String, required: true },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  mothersName: { type: String },
  registrationNumber: { type: String, required: true },
  enrolledCourseIds: [{ type: String }],
  academicHistory: [{
    term: String,
    enrolledCourseIds: [String],
    status: String
  }],
  photoUrl: { type: String },
  telegramChatId: { type: String },
  totalFee: { type: Number, default: 0 },
  amountPaid: { type: Number, default: 0 },
  monthlyFees: { 
    type: Map, 
    of: new mongoose.Schema({
      status: { type: String, enum: ['Paid', 'Unpaid'], required: true },
      method: { type: String, enum: ['Cash', 'Bank Transfer'] }
    }, { _id: false }) 
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
