const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  nationalId: { type: String, required: true },
  fullName: { type: String, required: true },
  fathersName: { type: String, required: true },
  mothersName: { type: String },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  email: { type: String, default: '' },
  username: { type: String, required: true, unique: true },
  password: { type: String, default: 'admin123' },
  role: { type: String, default: 'Admin' }
}, { timestamps: true });

module.exports = mongoose.model('Admin', adminSchema);
