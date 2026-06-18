require('dotenv').config();
require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs' } });

const mongoose = require('mongoose');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const FinanceLedger = require('./models/FinanceLedger');

const { initialStudents, initialTeachers } = require('../src/lib/sampleData.ts');

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected.');

    console.log('Clearing existing data...');
    await Student.deleteMany({});
    await Teacher.deleteMany({});
    await FinanceLedger.deleteMany({});

    console.log('Inserting Students...');
    await Student.insertMany(initialStudents);

    console.log('Inserting Teachers...');
    await Teacher.insertMany(initialTeachers);

    console.log('Database seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
