require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json());

// Connect to MongoDB
console.log(`Attempting to connect to MongoDB...`);
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Successfully connected to MongoDB Atlas Serverless');
  })
  .catch((err) => {
    console.error('\n❌ Failed to connect to MongoDB.');
    console.error('--- EXACT ERROR DETAILS ---');
    console.error('Name:', err.name);
    console.error('Message:', err.message);
    if (err.code) console.error('Code:', err.code);
    if (err.hostname) console.error('Hostname:', err.hostname);
    if (err.syscall) console.error('Syscall:', err.syscall);
    console.error('Full Error Dump:', err);
    console.error('---------------------------\n');
  });

// Routes
app.use('/api', apiRoutes);

app.listen(5000, '0.0.0.0', () => {
  console.log('Backend engine online on port 5000');
});
