require('dotenv').config();

const mongoose = require('mongoose');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const FinanceLedger = require('./models/FinanceLedger');

const seedDatabase = async () => {
  try {
    // Dynamically import the ES module (compiled or ts-node via tsx)
    // Actually, dynamic import of .ts still needs a loader if the backend doesn't support it natively.
    // The easiest way is to use `tsx` which handles both ESM and CJS transparently.
  } catch(e) { }
}
