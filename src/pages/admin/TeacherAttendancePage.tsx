import { useState } from 'react';
import { useDataStore } from '../../store/useDataStore';
import { ClipboardCheck, CheckCircle, Users, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TeacherAttendance } from '../../lib/sampleData';

const PANEL = 'bg-[#042f22]/90 backdrop-blur-xl border border-[#d4af37]/20 rounded-xl';

export default function TeacherAttendancePage() {
  const { teachers, teacherAttendance, addTeacherAttendanceBatch } = useDataStore();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState<Record<string, 'Present' | 'Absent' | 'Permission'>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const filtered = teachers.filter(t =>
    t.fullName.toLowerCase().includes(filter.toLowerCase()) ||
    t.nationalId.toLowerCase().includes(filter.toLowerCase())
  );

  const getStatus = (teacherId: string): 'Present' | 'Absent' | 'Permission' => {
    // Check local state first, then check DB records
    if (attendance[teacherId]) return attendance[teacherId];
    const saved = teacherAttendance.find(r => r.teacherId === teacherId && r.date === date);
    return saved?.status ?? 'Present';
  };

  const handleStatusChange = (teacherId: string, status: 'Present' | 'Absent' | 'Permission') => {
    setAttendance(prev => ({ ...prev, [teacherId]: status }));
  };

  // Reset local state when date changes so we reload from DB
  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    setAttendance({});
  };

  const handleSaveAll = async () => {
    if (teachers.length === 0) return;
    setSaving(true);
    const records: TeacherAttendance[] = teachers.map(t => ({
      id: `tatt_${t.id}_${date}`,
      teacherId: t.id,
      date,
      status: getStatus(t.id),
    }));
    await addTeacherAttendanceBatch(records);
    setSaving(false);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2500);
  };

  const presentCount = teachers.filter(t => getStatus(t.id) === 'Present').length;
  const absentCount  = teachers.filter(t => getStatus(t.id) === 'Absent').length;
  const permCount    = teachers.filter(t => getStatus(t.id) === 'Permission').length;

  // Mark all Present / all Absent quickly
  const markAll = (status: 'Present' | 'Absent') => {
    const next: Record<string, 'Present' | 'Absent' | 'Permission'> = {};
    teachers.forEach(t => { next[t.id] = status; });
    setAttendance(next);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`${PANEL} p-5 flex items-center gap-3`}>
        <div className="p-2 rounded-lg bg-[#d4af37]/10 text-[#d4af37]"><ClipboardCheck size={20} /></div>
        <div>
          <h2 className="text-xl font-bold text-[#d4af37]">Teacher Attendance</h2>
          <p className="text-white/60 text-sm mt-0.5">Log and track daily teacher attendance — saves to database.</p>
        </div>
      </div>

      {/* Controls */}
      <div className={`${PANEL} p-5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center`}>
        <div className="flex gap-3 flex-wrap w-full md:w-auto">
          {/* Search */}
          <input
            type="text"
            placeholder="Search teacher..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="flex-1 md:w-56 py-2.5 px-4 bg-black/30 border border-[#d4af37]/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#d4af37]/50 text-sm"
          />
          {/* Date picker */}
          <div className="flex items-center gap-2 bg-black/30 border border-[#d4af37]/20 rounded-xl px-3">
            <Calendar size={16} className="text-[#d4af37]/60 shrink-0" />
            <input
              type="date"
              value={date}
              onChange={e => handleDateChange(e.target.value)}
              className="py-2.5 bg-transparent text-white focus:outline-none text-sm"
            />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => markAll('Present')}
            className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/30 text-xs font-bold hover:bg-emerald-500/30 transition-all">
            All Present
          </button>
          <button onClick={() => markAll('Absent')}
            className="px-4 py-2 rounded-xl bg-red-500/20 text-red-400 border border-red-400/30 text-xs font-bold hover:bg-red-500/30 transition-all">
            All Absent
          </button>
          <button
            onClick={handleSaveAll}
            disabled={teachers.length === 0 || saving}
            className="flex items-center gap-2 bg-gradient-to-r from-[#d4af37] to-[#b8962e] text-[#064e3b] px-6 py-2.5 rounded-xl font-bold shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:scale-105 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
          >
            <ClipboardCheck size={16} />
            {saving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      {teachers.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Present', value: presentCount, color: 'text-emerald-400', border: 'border-emerald-400/20', bg: 'bg-emerald-400/10' },
            { label: 'Absent',  value: absentCount,  color: 'text-red-400',     border: 'border-red-400/20',     bg: 'bg-red-400/10' },
            { label: 'Permission', value: permCount, color: 'text-amber-400',   border: 'border-amber-400/20',   bg: 'bg-amber-400/10' },
          ].map(m => (
            <motion.div key={m.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className={`${PANEL} border ${m.border} ${m.bg} p-4 text-center`}>
              <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
              <p className="text-white/50 text-xs mt-1">{m.label}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Success Banner */}
      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-center gap-3 bg-emerald-400/10 border border-emerald-400/25 rounded-xl px-5 py-3 text-emerald-400 text-sm font-medium"
          >
            <CheckCircle size={18} />
            Attendance for {teachers.length} teachers saved successfully for {date}!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
        className={`${PANEL} p-0 overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#d4af37]/15 bg-black/40">
                <th className="p-4 text-[#d4af37] font-semibold text-sm">Faculty Name</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm">National ID</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm">Contact</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm text-center">Attendance Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((teacher, idx) => {
                const status = getStatus(teacher.id);
                return (
                  <motion.tr key={teacher.id}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(idx * 0.03, 0.4) }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4 font-semibold text-white">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center font-bold text-xs shrink-0">
                          {teacher.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-white text-sm font-semibold">{teacher.fullName}</p>
                          <p className="text-white/40 text-xs">{teacher.fathersName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-emerald-100/70 font-mono">{teacher.nationalId}</td>
                    <td className="p-4 text-sm text-emerald-100">{teacher.contact}</td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        {(['Present', 'Absent', 'Permission'] as const).map(s => (
                          <button
                            key={s}
                            onClick={() => handleStatusChange(teacher.id, s)}
                            className={`px-4 py-1.5 rounded-lg font-semibold text-xs transition-all border ${
                              status === s
                                ? s === 'Present'
                                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                                  : s === 'Absent'
                                  ? 'bg-red-500 text-white border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                                  : 'bg-amber-500 text-white border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                                : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={4} className="p-10 text-center text-white/30 text-sm flex flex-col items-center gap-2">
                  <Users size={32} className="text-white/20 mx-auto mb-2" />
                  No teachers found.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
