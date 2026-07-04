const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Course = require('../models/Course');
const FinanceLedger = require('../models/FinanceLedger');
const Attendance = require('../models/Attendance');
const TeacherAttendance = require('../models/TeacherAttendance');
const Grade = require('../models/Grade');
const Admin = require('../models/Admin');
const { sendTargetedNotification } = require('../utils/telegramBot');
const nodemailer = require('nodemailer');

// Helper: serialize a Mongoose doc so the frontend always gets the right 'id'
// Also converts Maps (monthlyFees, monthlySalaries) to plain objects
const toJSON = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject({ virtuals: false }) : { ...doc };

  // Convert Mongoose Maps to plain objects
  if (obj.monthlyFees instanceof Map) {
    const plain = {};
    obj.monthlyFees.forEach((v, k) => { plain[k] = v; });
    obj.monthlyFees = plain;
  } else if (obj.monthlyFees && typeof obj.monthlyFees === 'object' && !Array.isArray(obj.monthlyFees)) {
    // Already a plain object, leave as-is (handles re-serialisation)
    obj.monthlyFees = Object.fromEntries(Object.entries(obj.monthlyFees));
  }

  if (obj.monthlySalaries instanceof Map) {
    const plain = {};
    obj.monthlySalaries.forEach((v, k) => { plain[k] = v; });
    obj.monthlySalaries = plain;
  } else if (obj.monthlySalaries && typeof obj.monthlySalaries === 'object' && !Array.isArray(obj.monthlySalaries)) {
    obj.monthlySalaries = Object.fromEntries(Object.entries(obj.monthlySalaries));
  }

  // Ensure custom string `id` is exposed (not the Mongo _id)
  if (!obj.id && obj._id) obj.id = obj._id.toString();
  return obj;
};

// --- Admins ---
router.get('/admins', async (req, res) => {
  try {
    let admins = await Admin.find();
    if (admins.length === 0) {
      // Seed initial admin
      const initialAdmin = new Admin({
        id: 'admin_1', 
        nationalId: 'MA001',
        fullName: 'Master', 
        fathersName: 'Admin',
        phone: '+251 900 000 000', 
        address: 'System Headquarters',
        email: 'admin@madrasah.edu.et',
        username: 'admin', 
        password: 'admin123',
        role: 'Admin' 
      });
      await initialAdmin.save();
      admins = [initialAdmin];
    }
    res.json(admins.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/admins/:id', async (req, res) => {
  try {
    let admin = await Admin.findOne({ id: req.params.id });
    if (!admin) return res.status(404).json({ error: 'Admin not found.' });

    const { _id, __v, ...body } = req.body;
    Object.assign(admin, body);
    await admin.save();
    res.json(toJSON(admin));
  } catch (err) {
    console.error('PUT /admins/:id error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.delete('/admins/:id', async (req, res) => {
  try {
    await Admin.findOneAndDelete({ id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /admins/:id error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// --- Auth ---
router.post('/auth/forgot-password', async (req, res) => {
  try {
    const { username, targetEmail } = req.body; // e.g. targetEmail = jafferhussein@gmail.com
    
    // Find the admin
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(404).json({ error: 'Admin username not found.' });
    }

    // Set up nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'placeholder@gmail.com',
        pass: process.env.EMAIL_PASS || 'placeholder_app_password'
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER || 'no-reply@madrasah.com',
      to: targetEmail,
      subject: 'Madrasah System - Admin Password Recovery',
      text: `Hello ${admin.fullName},\n\nYour admin password for the Madrasah Management System is: ${admin.password}\n\nPlease keep this secure.\n\nThank you.`
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Password sent to email successfully.' });
  } catch (err) {
    console.error('Forgot password error:', err.message);
    res.status(500).json({ error: 'Failed to send email. Ensure EMAIL_USER and EMAIL_PASS are set in .env.' });
  }
});

// --- Students ---
router.get('/students', async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/students', async (req, res) => {
  try {
    const newStudent = new Student(req.body);
    const saved = await newStudent.save();
    res.status(201).json(toJSON(saved));
  } catch (err) {
    console.error('POST /students error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.put('/students/:id', async (req, res) => {
  try {
    // Use findOne + save so Mongoose virtuals and Map handling work correctly
    let student = await Student.findOne({ id: req.params.id });
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    const { _id, __v, ...body } = req.body;
    Object.assign(student, body);
    student.markModified('monthlyFees');
    await student.save();
    res.json(toJSON(student));
  } catch (err) {
    console.error('PUT /students/:id error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.delete('/students/:id', async (req, res) => {
  try {
    await Student.findOneAndDelete({ id: req.params.id });
    // Also clean up attendance records for this student
    await Attendance.deleteMany({ studentId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── Atomic Fee Payment Endpoint ──
const SCHOOL_MONTH_INDEX = {
  September: 9, October: 10, November: 11, December: 12,
  January: 1, February: 2, March: 3, April: 4, May: 5, June: 6
};
const SCHOOL_MONTHS_COUNT = 10;

router.put('/students/:id/fees', async (req, res) => {
  try {
    const { fees, newlyPaidMonths, totalFee } = req.body;

    const student = await Student.findOne({ id: req.params.id });
    if (!student) return res.status(404).json({ error: 'Student not found.' });

    // 1. Compute amountPaid from the fees map
    const paidCount = Object.values(fees).filter(f => f.status === 'Paid').length;
    const monthlyRate = Math.round((totalFee || student.totalFee || 0) / SCHOOL_MONTHS_COUNT);
    const amountPaid = paidCount * monthlyRate;

    // 2. Persist updated monthlyFees + amountPaid using direct Map assignment
    student.monthlyFees = new Map(Object.entries(fees));
    student.amountPaid = amountPaid;
    student.markModified('monthlyFees');
    await student.save();

    // 3. Auto-create Attendance 'Present' records for newly paid months
    const attendanceSaved = [];
    const currentYear = new Date().getFullYear();
    for (const month of (newlyPaidMonths || [])) {
      const monthNum = SCHOOL_MONTH_INDEX[month];
      if (!monthNum) continue;
      const year = monthNum >= 9 ? currentYear : currentYear + 1;
      const dateStr = `${year}-${String(monthNum).padStart(2, '0')}-01`;
      const stableId = `att_fee_${student.id}_${month}_${year}`;

      // Remove any conflicting doc first to avoid duplicate key on id
      await Attendance.deleteOne({ id: stableId });

      const attRecord = await Attendance.findOneAndUpdate(
        { studentId: student.id, courseId: 'fee_month', date: dateStr },
        { $set: { id: stableId, studentId: student.id, courseId: 'fee_month', date: dateStr, status: 'Present' } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      attendanceSaved.push(toJSON(attRecord));

      // 4. Finance Ledger — one Income entry per newly paid month
      const ledgerId = `fin_fee_${student.id}_${month}_${Date.now()}`;
      const ledgerEntry = new FinanceLedger({
        id: ledgerId,
        type: 'Income',
        category: 'Student Fee',
        date: new Date().toISOString().split('T')[0],
        amount: monthlyRate,
        description: `🔔 [Income Alert] Fee for ${month} received from ${student.fullName} (${student.registrationNumber}) via ${fees[month]?.method || 'Cash'}`
      });
      await ledgerEntry.save();

      // 5. Telegram notification per month
      if (student.telegramChatId) {
        try {
          await sendTargetedNotification(
            student.telegramChatId,
            `🔔 Hello ${student.fullName}, your school fee for *${month}* (ETB ${monthlyRate.toLocaleString()}) has been confirmed. JazakAllah Khayr! ✅`
          );
        } catch (tgErr) {
          console.warn('Telegram notification failed (non-fatal):', tgErr.message);
        }
      }
    }

    res.json({ student: toJSON(student), attendanceSaved });
  } catch (err) {
    console.error('PUT /students/:id/fees error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// Upsert attendance for a single student
router.put('/students/:id/attendance', async (req, res) => {
  try {
    const records = req.body.records || [];
    const results = [];
    for (const record of records) {
      const stableId = record.id || `att_${req.params.id}_${record.courseId}_${record.date}`;
      // Remove any conflicting doc first to avoid duplicate key on unique `id`
      await Attendance.deleteOne({ id: stableId, $nor: [{ studentId: req.params.id, courseId: record.courseId, date: record.date }] });
      const payload = { studentId: req.params.id, courseId: record.courseId, date: record.date, status: record.status, id: stableId };
      const updated = await Attendance.findOneAndUpdate(
        { studentId: req.params.id, courseId: record.courseId, date: record.date },
        { $set: payload },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      results.push(toJSON(updated));
    }
    res.json(results);
  } catch (err) {
    console.error('PUT /students/:id/attendance error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// Upsert marks/grades for a single student
router.put('/students/:id/marks', async (req, res) => {
  try {
    const records = req.body.records || [];
    const results = [];
    for (const record of records) {
      const stableId = `grd_${req.params.id}_${record.courseId}`;
      const payload = { ...record, studentId: req.params.id, id: record.id || stableId };
      const updated = await Grade.findOneAndUpdate(
        { studentId: req.params.id, courseId: record.courseId },
        { $set: payload },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      results.push(toJSON(updated));
    }
    res.json(results);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Teachers ---
router.get('/teachers', async (req, res) => {
  try {
    const teachers = await Teacher.find();
    res.json(teachers.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/teachers', async (req, res) => {
  try {
    const newTeacher = new Teacher(req.body);
    const saved = await newTeacher.save();
    res.status(201).json(toJSON(saved));
  } catch (err) {
    console.error('POST /teachers error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.put('/teachers/:id', async (req, res) => {
  try {
    let teacher = await Teacher.findOne({ id: req.params.id });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found.' });

    const { _id, __v, _salaryPaidTrigger, _salaryMonth, _salaryMethod, ...body } = req.body;
    Object.assign(teacher, body);
    teacher.markModified('monthlySalaries');
    await teacher.save();

    // Legacy trigger support
    if (req.body._salaryPaidTrigger) {
      const monthName = req.body._salaryMonth || 'the month';
      const method = req.body._salaryMethod || 'Cash';
      const ledgerEntry = new FinanceLedger({
        id: `fin_${Date.now()}`,
        type: 'Outcome',
        category: 'Teacher Salary',
        date: new Date().toISOString().split('T')[0],
        amount: teacher.baseSalary,
        description: `Salary disbursed to ${teacher.fullName} for ${monthName} via ${method}`
      });
      await ledgerEntry.save();
    }

    res.json(toJSON(teacher));
  } catch (err) {
    console.error('PUT /teachers/:id error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.delete('/teachers/:id', async (req, res) => {
  try {
    await Teacher.findOneAndDelete({ id: req.params.id });
    // Also clean up attendance records for this teacher
    await TeacherAttendance.deleteMany({ teacherId: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Pay teacher salary for a specific month
router.put('/teachers/:id/salary', async (req, res) => {
  try {
    const { month, status, method } = req.body;
    if (!month || !status) {
      return res.status(400).json({ error: 'month and status are required.' });
    }

    const teacher = await Teacher.findOne({ id: req.params.id });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found.' });

    // Update the month entry in the monthlySalaries Map
    if (!teacher.monthlySalaries) teacher.monthlySalaries = new Map();
    teacher.monthlySalaries.set(month, { status, method: method || 'Cash' });
    teacher.markModified('monthlySalaries');
    await teacher.save();

    // Auto-create Finance Ledger entry
    const ledgerEntry = new FinanceLedger({
      id: `fin_sal_${teacher.id}_${month}_${Date.now()}`,
      type: 'Outcome',
      category: 'Teacher Salary',
      date: new Date().toISOString().split('T')[0],
      amount: teacher.baseSalary,
      description: `Salary disbursed to ${teacher.fullName} for ${month} via ${method || 'Cash'}`
    });
    await ledgerEntry.save();

    // Dispatch Telegram notification
    if (teacher.telegramChatId) {
      try {
        await sendTargetedNotification(
          teacher.telegramChatId,
          `💸 Hello ${teacher.fullName}, your salary for *${month}* (${teacher.baseSalary.toLocaleString()} ETB) has been disbursed via ${method || 'Cash'}. Alhamdulillah! 🎉`
        );
      } catch (tgErr) {
        console.warn('Telegram notification failed (non-fatal):', tgErr.message);
      }
    }

    res.json(toJSON(teacher));
  } catch (err) {
    console.error('PUT /teachers/:id/salary error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// Upsert attendance for a single teacher
router.put('/teachers/:id/attendance', async (req, res) => {
  try {
    const records = req.body.records || [];
    const results = [];
    for (const record of records) {
      const stableId = record.id || `tatt_${req.params.id}_${record.date}`;
      // Remove conflicting doc to avoid duplicate key on unique `id`
      await TeacherAttendance.deleteOne({ id: stableId, $nor: [{ teacherId: req.params.id, date: record.date }] });
      const payload = { teacherId: req.params.id, date: record.date, status: record.status, id: stableId };
      const updated = await TeacherAttendance.findOneAndUpdate(
        { teacherId: req.params.id, date: record.date },
        { $set: payload },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      results.push(toJSON(updated));
    }
    res.json(results);
  } catch (err) {
    console.error('PUT /teachers/:id/attendance error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

// --- Courses ---
router.get('/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/courses', async (req, res) => {
  try {
    const newCourse = new Course(req.body);
    const saved = await newCourse.save();
    res.status(201).json(toJSON(saved));
  } catch (err) {
    console.error('POST /courses error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.put('/courses/:id', async (req, res) => {
  try {
    const updated = await Course.findOneAndUpdate({ id: req.params.id }, { $set: req.body }, { new: true });
    res.json(toJSON(updated));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/courses/:id', async (req, res) => {
  try {
    await Course.findOneAndDelete({ id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Finance Ledger ---
router.get('/finance', async (req, res) => {
  try {
    const ledgers = await FinanceLedger.find();
    res.json(ledgers.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/finance', async (req, res) => {
  try {
    const newEntry = new FinanceLedger(req.body);
    const saved = await newEntry.save();
    res.status(201).json(toJSON(saved));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/finance/:id', async (req, res) => {
  try {
    let entry = await FinanceLedger.findOne({ id: req.params.id });
    if (!entry) return res.status(404).json({ error: 'Transaction not found.' });
    const { _id, __v, ...body } = req.body;
    Object.assign(entry, body);
    await entry.save();
    res.json(toJSON(entry));
  } catch (err) {
    console.error('PUT /finance/:id error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

router.delete('/finance/:id', async (req, res) => {
  try {
    await FinanceLedger.findOneAndDelete({ id: req.params.id });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// --- Notifications Hub ---
router.post('/notifications/send', async (req, res) => {
  try {
    const { targetType, targetId, message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message content is required.' });

    if (targetType === 'student_individual') {
      const student = await Student.findOne({ id: targetId });
      if (student && student.telegramChatId) await sendTargetedNotification(student.telegramChatId, message);
    } else if (targetType === 'teacher_individual') {
      const teacher = await Teacher.findOne({ id: targetId });
      if (teacher && teacher.telegramChatId) await sendTargetedNotification(teacher.telegramChatId, message);
    } else if (targetType === 'course') {
      const students = await Student.find({ enrolledCourseIds: targetId, telegramChatId: { $exists: true, $ne: '' } });
      const teachers = await Teacher.find({ assignedCourseIds: targetId, telegramChatId: { $exists: true, $ne: '' } });
      for (const s of students) await sendTargetedNotification(s.telegramChatId, message);
      for (const t of teachers) await sendTargetedNotification(t.telegramChatId, message);
    } else if (targetType === 'all_students') {
      const students = await Student.find({ telegramChatId: { $exists: true, $ne: '' } });
      for (const s of students) await sendTargetedNotification(s.telegramChatId, message);
    } else if (targetType === 'all_teachers') {
      const teachers = await Teacher.find({ telegramChatId: { $exists: true, $ne: '' } });
      for (const t of teachers) await sendTargetedNotification(t.telegramChatId, message);
    } else {
      return res.status(400).json({ error: 'Invalid targetType' });
    }

    res.json({ success: true, message: 'Notifications dispatched successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Attendance ---
router.get('/attendance', async (req, res) => {
  try {
    const attendance = await Attendance.find();
    res.json(attendance.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/attendance/batch', async (req, res) => {
  try {
    const records = req.body.records || [];
    const results = [];
    for (const record of records) {
      const stableId = record.id || `att_${record.studentId}_${record.courseId}_${record.date}`;
      await Attendance.deleteOne({ id: stableId, $nor: [{ studentId: record.studentId, courseId: record.courseId, date: record.date }] });
      const updated = await Attendance.findOneAndUpdate(
        { studentId: record.studentId, courseId: record.courseId, date: record.date },
        { $set: { ...record, id: stableId } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      results.push(toJSON(updated));
    }
    res.status(200).json(results);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Teacher Attendance ---
router.get('/teacher-attendance', async (req, res) => {
  try {
    const attendance = await TeacherAttendance.find();
    res.json(attendance.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/teacher-attendance/batch', async (req, res) => {
  try {
    const records = req.body.records || [];
    const results = [];
    for (const record of records) {
      const stableId = record.id || `tatt_${record.teacherId}_${record.date}`;
      await TeacherAttendance.deleteOne({ id: stableId, $nor: [{ teacherId: record.teacherId, date: record.date }] });
      const updated = await TeacherAttendance.findOneAndUpdate(
        { teacherId: record.teacherId, date: record.date },
        { $set: { ...record, id: stableId } },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      results.push(toJSON(updated));
    }
    res.status(200).json(results);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Grades ---
router.get('/grades', async (req, res) => {
  try {
    const grades = await Grade.find();
    res.json(grades.map(toJSON));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/grades/batch', async (req, res) => {
  try {
    const records = req.body.records || [];
    const results = [];
    for (const record of records) {
      const updated = await Grade.findOneAndUpdate(
        { id: record.id },
        { $set: record },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );
      results.push(toJSON(updated));
    }
    res.status(200).json(results);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
