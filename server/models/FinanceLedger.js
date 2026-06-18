const mongoose = require('mongoose');

const financeLedgerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, enum: ['Income', 'Outcome'], required: true },
  category: { type: String, required: true },
  date: { type: String, required: true },
  amount: { type: Number, required: true },
  description: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('FinanceLedger', financeLedgerSchema);
