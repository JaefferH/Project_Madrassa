import { useDataStore } from '../../store/useDataStore';
import { useAppStore } from '../../store/useAppStore';
import { Users, Calendar, ScrollText, BookOpen, Phone, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const CARD = 'bg-[#042f22]/90 backdrop-blur-xl border border-[#d4af37]/20 rounded-xl';

export default function TeacherDashboard() {
  const { currentUser } = useAppStore();
  const { teachers, courses, students } = useDataStore();

  const teacher = teachers.find(t => t.id === currentUser?.id);
  const myCourses = courses.filter(c => c.teacherId === teacher?.id);
  const myCourseIds = myCourses.map(c => c.id);
  const myStudents = students.filter(s =>
    s.enrolledCourseIds.some(cId => myCourseIds.includes(cId))
  );

  const stats = [
    {
      label: 'My Students',
      value: myStudents.length,
      sub: 'enrolled in my courses',
      icon: Users,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10',
      border: 'border-blue-400/20',
    },
    {
      label: 'My Courses',
      value: myCourses.length,
      sub: 'assigned by admin',
      icon: BookOpen,
      color: 'text-[#d4af37]',
      bg: 'bg-[#d4af37]/10',
      border: 'border-[#d4af37]/20',
    },
    {
      label: 'Next Class',
      value: myCourses[0]?.name || 'N/A',
      sub: myCourses[0]?.schedule || '—',
      icon: Calendar,
      color: 'text-emerald-400',
      bg: 'bg-emerald-400/10',
      border: 'border-emerald-400/20',
    },
  ];

  return (
    <div className="space-y-6">

      {/* ── Teacher Profile Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className={`${CARD} p-7 flex flex-col md:flex-row items-center gap-6`}
      >
        <div className="w-20 h-20 rounded-full bg-[#d4af37]/20 border-2 border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] font-bold text-3xl shadow-[0_0_24px_rgba(212,175,55,0.2)] shrink-0">
          {teacher?.fullName.charAt(0) ?? '?'}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-2xl font-bold text-white">Welcome, {teacher?.fullName ?? 'Teacher'}</h2>
          <p className="text-emerald-100/70 mt-1">@{teacher?.username} · ID: {teacher?.nationalId}</p>
          <div className="flex flex-wrap gap-3 mt-3 justify-center md:justify-start">
            <div className="flex items-center gap-1.5 text-emerald-100/60 text-sm">
              <Phone size={13} className="text-[#d4af37]/60" />
              {teacher?.contact || 'No contact'}
            </div>
            <div className="flex items-center gap-1.5 text-emerald-100/60 text-sm">
              <BookOpen size={13} className="text-[#d4af37]/60" />
              {myCourses.length} Course{myCourses.length !== 1 ? 's' : ''}
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold">
              <TrendingUp size={13} />
              ETB {teacher?.baseSalary?.toLocaleString() ?? '—'}/mo
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }}
              className={`${CARD} border ${s.border} p-6 flex items-center gap-4`}
            >
              <div className={`p-3 rounded-xl ${s.bg} ${s.color} shrink-0`}><Icon size={22} /></div>
              <div>
                <p className="text-white/50 text-sm font-medium">{s.label}</p>
                <h3 className={`text-2xl font-bold ${s.color} leading-tight`}>{s.value}</h3>
                <p className="text-white/30 text-xs mt-0.5">{s.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── My Courses Overview ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
        className={`${CARD} p-6`}
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-[#d4af37]/10 text-[#d4af37]"><ScrollText size={18} /></div>
          <h3 className="text-[#d4af37] font-semibold text-base">My Assigned Courses</h3>
        </div>
        {myCourses.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-8">No courses assigned yet by the admin.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myCourses.map((course, idx) => {
              const enrolled = students.filter(s => s.enrolledCourseIds.includes(course.id)).length;
              return (
                <motion.div key={course.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + idx * 0.07 }}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-[#d4af37]/30 hover:bg-white/8 transition-all">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-white font-semibold text-sm">{course.name}</h4>
                    <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded-full">{course.id}</span>
                  </div>
                  <div className="space-y-1.5 text-xs text-emerald-100/70">
                    <p>⏰ {course.schedule || '—'}</p>
                    <p>📍 {course.classroom || '—'}</p>
                    <p className="text-emerald-400 font-medium">👥 {enrolled} students enrolled</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
