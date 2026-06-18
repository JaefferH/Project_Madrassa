import 'dotenv/config';
import mongoose from 'mongoose';
import Student from './models/Student.js';
import Teacher from './models/Teacher.js';
import FinanceLedger from './models/FinanceLedger.js';
import { initialStudents, initialTeachers } from '../src/lib/sampleData.ts';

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
