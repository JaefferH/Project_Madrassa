import { useState, useEffect } from 'react';
import { useDataStore } from '../../store/useDataStore';
import { Search, Plus, Edit2, Trash2, CheckCircle, Users, Wallet, BookOpen, Eye, X, AlertTriangle, HandCoins, Building } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SlideModal, { FormField, SubmitBtn } from '../../components/SlideModal';
import StudentDossier from '../../components/StudentDossier';
import type { Student, Attendance } from '../../lib/sampleData';

const PANEL = 'bg-[#042f22]/90 backdrop-blur-xl border border-[#d4af37]/20 rounded-xl';
const BLANK: Omit<Student, 'id'> = {
  fullName: '', fathersName: '', mothersName: '', phone: '', address: '', registrationNumber: '',
  enrolledCourseIds: [], academicHistory: [], totalFee: 1500, amountPaid: 0, monthlyFees: {}, telegramChatId: '',
};

const SCHOOL_MONTHS = [
  'September', 'October', 'November', 'December',
  'January', 'February', 'March', 'April', 'May', 'June'
];

// ── Student Daily Attendance Logger ──
function StudentAttendanceLogger({ student, onClose, onSave }: {
  student: Student;
  onClose: () => void;
  onSave: (record: Attendance) => void;
}) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'Present' | 'Absent' | 'Permission'>('Present');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="relative bg-[#042f22] border border-[#d4af37]/30 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold">Log Attendance</h3>
            <p className="text-[#d4af37] text-xs mt-0.5">{student.fullName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-white/40 hover:text-white transition-colors rounded-lg hover:bg-white/10">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
             <label className="block text-white/60 text-xs font-semibold mb-1.5">Select Date</label>
             <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-[#d4af37]/50" />
          </div>

          <div>
             <label className="block text-white/60 text-xs font-semibold mb-1.5">Attendance Status</label>
             <div className="grid grid-cols-3 gap-2">
               {['Present', 'Absent', 'Permission'].map((s) => (
                 <button
                   key={s}
                   onClick={() => setStatus(s as any)}
                   className={`py-2 rounded-lg text-xs font-bold transition-all border ${
                     status === s 
                       ? s === 'Present' ? 'bg-emerald-500 text-white border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                         : s === 'Absent' ? 'bg-red-500 text-white border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                         : 'bg-amber-500 text-white border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                       : 'bg-black/30 text-white/50 border-white/10 hover:border-white/30'
                   }`}
                 >
                   {s}
                 </button>
               ))}
             </div>
          </div>
        </div>

        <button
          onClick={() => {
            onSave({
              id: `s_att_${Date.now()}`,
              studentId: student.id,
              courseId: 'general',
              date,
              status
            });
            onClose();
          }}
          className="w-full bg-gradient-to-r from-[#d4af37] to-[#b8962e] text-[#064e3b] font-bold py-2.5 rounded-xl hover:scale-[1.02] transition-all text-sm shadow-lg mt-2"
        >
          Save Log
        </button>
      </motion.div>
    </div>
  );
}

// ── Monthly Fee Popover with Confirmation Safeguard ──
function MonthlyFeeGrid({ student, onClose, onSave }: {
  student: Student;
  onClose: () => void;
  onSave: (fees: NonNullable<Student['monthlyFees']>, newlyPaidMonths: string[]) => void;
}) {
  const [fees, setFees] = useState<NonNullable<Student['monthlyFees']>>(
    student.monthlyFees || {}
  );
  const [confirmingMonth, setConfirmingMonth] = useState<string | null>(null);
  const [revertingMonth, setRevertingMonth] = useState<string | null>(null);
  const [method, setMethod] = useState<'Cash' | 'Bank Transfer'>('Cash');

  const toggle = (month: string) => {
    if (fees[month]?.status === 'Paid') {
      // Reversal safeguard
      setRevertingMonth(month);
    } else {
      // Require confirmation to mark as Paid
      setConfirmingMonth(month);
      setMethod('Cash');
    }
  };

  const confirmReversal = () => {
    if (revertingMonth) {
      const newFees = { ...fees };
      delete newFees[revertingMonth];
      setFees(newFees);
      setRevertingMonth(null);
    }
  };

  const confirmPayment = () => {
    if (confirmingMonth) {
      setFees(prev => ({
        ...prev,
        [confirmingMonth]: { status: 'Paid', method }
      }));
      setConfirmingMonth(null);
    }
  };

  const paidCount = Object.values(fees).filter(v => v.status === 'Paid').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="relative bg-[#042f22] border border-[#d4af37]/30 rounded-2xl shadow-2xl w-full max-w-sm p-5 space-y-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold text-sm">{student.fullName}</h3>
            <p className="text-[#d4af37] text-xs font-mono">{student.registrationNumber}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-white/40 hover:text-white transition-colors rounded-lg hover:bg-white/10">
            <X size={16} />
          </button>
        </div>

        {/* Progress */}
        <div className="bg-black/30 rounded-xl px-4 py-2.5 flex items-center justify-between border border-white/5">
          <span className="text-white/60 text-xs">Monthly Fee Progress</span>
          <span className="text-[#d4af37] font-bold text-sm">{paidCount}/{SCHOOL_MONTHS.length} Paid</span>
        </div>

        {/* Month Grid */}
        <div className="grid grid-cols-2 gap-2 relative">
          {SCHOOL_MONTHS.map(month => {
            const isPaid = fees[month]?.status === 'Paid';
            return (
              <button
                key={month}
                onClick={() => toggle(month)}
                className={`flex flex-col items-start px-3 py-2.5 rounded-xl border transition-all ${
                  isPaid
                    ? 'bg-emerald-400/15 border-emerald-400/40 text-emerald-400 hover:bg-emerald-400/25'
                    : 'bg-red-400/10 border-red-400/20 text-red-400 hover:bg-red-400/20'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-semibold text-xs">{month}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${isPaid ? 'bg-emerald-400/20' : 'bg-red-400/15'}`}>
                    {isPaid ? 'PAID' : 'DUE'}
                  </span>
                </div>
                {isPaid && (
                  <span className="text-[10px] mt-1 opacity-70">
                    {fees[month].method}
                  </span>
                )}
              </button>
            );
          })}

          {/* Transactional Confirmation Safeguard */}
          <AnimatePresence>
            {confirmingMonth && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 z-10 flex items-center justify-center"
              >
                <div className="absolute inset-0 bg-[#042f22]/95 backdrop-blur-md rounded-xl" />
                <div className="relative p-4 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-amber-400/20 text-amber-400 flex items-center justify-center mx-auto">
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <h4 className="text-white font-bold">Confirm Payment</h4>
                    <p className="text-white/60 text-xs mt-1 mb-3">
                      Process fee payment for <span className="text-[#d4af37] font-bold">{confirmingMonth}</span>.
                    </p>
                    
                    <div className="space-y-2 text-left">
                      <p className="text-white/60 text-xs font-semibold">Payment Method</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setMethod('Cash')}
                          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all border ${
                            method === 'Cash' ? 'bg-[#d4af37] text-[#064e3b] border-[#d4af37]' : 'bg-black/30 text-white/50 border-white/10 hover:border-[#d4af37]/50'
                          }`}
                        >
                          <HandCoins size={14} /> Cash
                        </button>
                        <button
                          onClick={() => setMethod('Bank Transfer')}
                          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all border ${
                            method === 'Bank Transfer' ? 'bg-[#d4af37] text-[#064e3b] border-[#d4af37]' : 'bg-black/30 text-white/50 border-white/10 hover:border-[#d4af37]/50'
                          }`}
                        >
                          <Building size={14} /> Bank Transfer
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setConfirmingMonth(null)}
                      className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white text-xs font-bold hover:bg-white/20 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={confirmPayment}
                      className="flex-1 px-4 py-2 rounded-lg bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all"
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Reversal Safeguard Modal */}
          <AnimatePresence>
            {revertingMonth && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 z-20 flex items-center justify-center p-2"
              >
                <div className="absolute inset-0 bg-[#021a12]/95 backdrop-blur-md rounded-xl" />
                <div className="relative w-full bg-[#042f22] border border-red-500/50 p-5 rounded-xl shadow-2xl space-y-4 text-center">
                   <h4 className="text-white font-bold">Confirm Reversal</h4>
                   <p className="text-white/60 text-xs">Are you sure you want to remove/revert this fee payment for <span className="text-red-400 font-bold">{revertingMonth}</span>?</p>
                   <div className="flex items-center gap-2 pt-2">
                     <button onClick={() => setRevertingMonth(null)} className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white text-xs font-bold hover:bg-white/20 transition-colors">Cancel</button>
                     <button onClick={confirmReversal} className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-bold hover:bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all">Confirm Reversal</button>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Save */}
        <button
          onClick={() => {
            // Find newly paid months to post to ledger
            const oldFees = student.monthlyFees || {};
            const newlyPaid = Object.keys(fees).filter(m => fees[m]?.status === 'Paid' && oldFees[m]?.status !== 'Paid');
            onSave(fees, newlyPaid);
            onClose();
          }}
          className="w-full bg-gradient-to-r from-[#d4af37] to-[#b8962e] text-[#064e3b] font-bold py-2.5 rounded-xl hover:scale-[1.02] transition-all text-sm shadow-lg"
        >
          Save Fee Status
        </button>
      </motion.div>
    </div>
  );
}

export default function StudentLedgerHub() {
  const { students, courses, addStudent, updateStudent, deleteStudent, payStudentFee } = useDataStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [viewingDossier, setViewingDossier] = useState<Student | null>(null);
  const [feeStudent, setFeeStudent] = useState<Student | null>(null);
  const [form, setForm] = useState(BLANK);
  const [saved, setSaved] = useState(false);

  const filtered = students.filter(s =>
    s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalFeeCollected = students.reduce((acc, s) => acc + s.amountPaid, 0);
  const fullyPaid = students.filter(s => s.amountPaid >= s.totalFee).length;

  const openAdd = () => { setEditing(null); setForm(BLANK); setModalOpen(true); };
  const openEdit = (s: Student) => { setEditing(s); setForm({ ...s }); setModalOpen(true); };
  const handleClose = () => { setModalOpen(false); setEditing(null); };

  // Auto-generate ID when names change
  useEffect(() => {
    if (!editing && form.fullName && form.fathersName) {
      const fNameInit = form.fullName.charAt(0).toUpperCase();
      const fatherInit = form.fathersName.charAt(0).toUpperCase();
      const currentCount = students.length + 1;
      const newId = `S${fNameInit}${fatherInit}${currentCount.toString().padStart(4, '0')}`;
      if (form.registrationNumber !== newId) {
        setForm(prev => ({ ...prev, registrationNumber: newId }));
      }
    }
  }, [form.fullName, form.fathersName, editing, students.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      updateStudent({ ...form, id: editing.id } as Student);
    } else {
      addStudent({
        ...form,
        id: `stu_${Date.now()}`,
        registrationNumber: form.registrationNumber || `REG-${Date.now()}`,
      } as Student);
    }
    setSaved(true);
    setTimeout(() => { setSaved(false); handleClose(); }, 1200);
  };

  const handleSaveFees = (fees: NonNullable<Student['monthlyFees']>, newlyPaidMonths: string[]) => {
    if (!feeStudent) return;
    // Single atomic call: persists fees, auto-logs attendance, writes ledger, fires Telegram
    payStudentFee(feeStudent.id, fees, newlyPaidMonths, feeStudent.totalFee);
  };

  const setF = (k: keyof typeof form, v: string | number) =>
    setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className="space-y-6">

      {/* ── Metric Summary Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: students.length, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
          { label: 'Showing', value: filtered.length, icon: Search, color: 'text-[#d4af37]', bg: 'bg-[#d4af37]/10' },
          { label: 'Fully Paid', value: fullyPaid, icon: Wallet, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { label: 'Fee Collected', value: `ETB ${totalFeeCollected.toLocaleString()}`, icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-400/10' },
        ].map((m, i) => {
          const Icon = m.icon;
          return (
            <motion.div key={m.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className={`${PANEL} p-4 flex items-center gap-3`}>
              <div className={`p-2 rounded-lg ${m.bg} ${m.color} shrink-0`}><Icon size={18} /></div>
              <div>
                <p className="text-white/50 text-xs font-medium uppercase tracking-wider">{m.label}</p>
                <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Toolbar ── */}
      <div className={`${PANEL} p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4`}>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
          <input
            type="text"
            placeholder="Search student ledger..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-black/40 border border-[#d4af37]/20 rounded-xl text-white placeholder-white/40
              focus:outline-none focus:ring-2 focus:ring-[#d4af37]/50 text-sm"
          />
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-gradient-to-r from-[#d4af37] to-[#b8962e] text-[#064e3b]
            font-bold px-5 py-2.5 rounded-xl shadow-[0_0_15px_rgba(212,175,55,0.35)] hover:scale-105 transition-all text-sm shrink-0"
        >
          <Plus size={18} /> Add Student
        </button>
      </div>

      {/* ── Table ── */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        className={`${PANEL} p-0 overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#d4af37]/15 bg-black/40">
                <th className="p-4 text-[#d4af37] font-semibold text-sm">Reg. ID</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm">Name</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm">Phone</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm">Address</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm text-center">Fee Status</th>
                <th className="p-4 text-[#d4af37] font-semibold text-sm text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, idx) => {
                const fees = student.monthlyFees || {};
                const paidMonths = Object.values(fees).filter(v => v.status === 'Paid').length;
                const totalMonths = SCHOOL_MONTHS.length;
                const balance = student.totalFee - student.amountPaid;
                const feeStatus = balance <= 0 ? 'Paid' : student.amountPaid > 0 ? 'Partial' : 'Unpaid';

                return (
                  <motion.tr
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(idx * 0.03, 0.4) }}
                    key={student.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="p-4 text-sm text-emerald-100/70 font-medium">{student.registrationNumber}</td>
                    <td className="p-4 font-semibold text-white">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#d4af37]/20 text-[#d4af37] flex items-center justify-center font-bold text-xs shrink-0">
                          {student.fullName.charAt(0)}
                        </div>
                        <button
                          onClick={() => setViewingDossier(student)}
                          className="text-left hover:text-[#d4af37] underline-offset-4 hover:underline transition-all outline-none"
                          title="Open Dossier"
                        >
                          {student.fullName}
                        </button>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-emerald-100">{student.phone}</td>
                    <td className="p-4 text-sm text-emerald-100 truncate max-w-xs">{student.address}</td>
                    <td className="p-4 text-center">
                      <div className="flex flex-col items-center gap-2">
                        {/* Clickable Fee Cell */}
                        <button
                          onClick={() => setFeeStudent(student)}
                          title="Manage monthly fee payments"
                          className="group inline-flex flex-col items-center gap-1 w-full"
                        >
                          <span className={`w-full px-3 py-1.5 rounded-full text-xs font-bold transition-all group-hover:scale-[1.02] ${
                            feeStatus === 'Paid' ? 'bg-emerald-400/15 text-emerald-400 group-hover:bg-emerald-400/25' :
                            feeStatus === 'Partial' ? 'bg-amber-400/15 text-amber-400 group-hover:bg-amber-400/25' :
                            'bg-red-400/15 text-red-400 group-hover:bg-red-400/25'
                          }`}>
                            Manage Fee
                          </span>
                          <span className="text-[10px] text-white/40 group-hover:text-white/80 transition-colors font-bold">
                            {paidMonths}/{totalMonths} months
                          </span>
                        </button>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => setViewingDossier(student)} className="p-2 text-[#d4af37]/70 hover:text-[#d4af37] hover:bg-[#d4af37]/10 rounded-lg transition-all" title="View Dossier">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => openEdit(student)} className="p-2 text-[#d4af37]/70 hover:text-[#d4af37] hover:bg-[#d4af37]/10 rounded-lg transition-all" title="Edit">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => { if (window.confirm(`Are you sure you want to delete ${student.fullName}? This action cannot be undone.`)) deleteStudent(student.id); }} className="p-2 text-red-400/70 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="p-10 text-center text-white/40 text-sm">No students found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* ── Slide Modal ── */}
      <SlideModal open={modalOpen} onClose={handleClose} title={editing ? 'Edit Student' : 'Add New Student'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormField label="First Name *" required value={form.fullName} onChange={e => setF('fullName', e.target.value)} placeholder="e.g. Samuel" />
          <FormField label="Father's Name *" required value={form.fathersName || ''} onChange={e => setF('fathersName', e.target.value)} placeholder="e.g. David" />
          <FormField label="Mother's Name *" required value={form.mothersName || ''} onChange={e => setF('mothersName', e.target.value)} placeholder="e.g. Fatima" />
          
          <div className="space-y-1">
            <label className="block text-sm font-semibold text-white/80">Student ID</label>
            <input 
              type="text" 
              value={form.registrationNumber} 
              readOnly
              className="w-full bg-black/40 border border-[#d4af37]/25 rounded-xl px-4 py-2.5 text-[#d4af37] font-mono focus:outline-none cursor-not-allowed opacity-80" 
              placeholder="Auto-generated" 
            />
          </div>

          <FormField label="Phone" value={form.phone} onChange={e => setF('phone', e.target.value)} placeholder="+251 9xx xxx xxx" />
          <FormField label="Address" value={form.address} onChange={e => setF('address', e.target.value)} placeholder="Addis Ababa, Sub-city…" />
          <FormField label="Telegram Chat ID (Optional)" value={form.telegramChatId || ''} onChange={e => setF('telegramChatId', e.target.value)} placeholder="e.g. 123456789" />
          <FormField label="Total Fee (ETB)" type="number" value={form.totalFee} onChange={e => setF('totalFee', Number(e.target.value))} />
          <FormField label="Amount Paid (ETB)" type="number" value={form.amountPaid} onChange={e => setF('amountPaid', Number(e.target.value))} />

          {/* ── Course Assignment (Assigns Teacher automatically) ── */}
          <div className="space-y-1.5 pt-2">
            <label className="block text-sm font-medium text-white/80">Enrolled Courses (Assigns Teacher)</label>
            <div className="bg-black/30 border border-[#d4af37]/20 rounded-xl p-3 max-h-48 overflow-y-auto space-y-3">
              {courses.map(course => (
                <label key={course.id} className="flex items-start gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center mt-0.5">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={form.enrolledCourseIds.includes(course.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setF('enrolledCourseIds', [...form.enrolledCourseIds, course.id]);
                        } else {
                          setF('enrolledCourseIds', form.enrolledCourseIds.filter(id => id !== course.id));
                        }
                      }}
                    />
                    <div className="w-4 h-4 border border-[#d4af37]/40 rounded peer-checked:bg-[#d4af37] peer-checked:border-[#d4af37] transition-all" />
                    <CheckCircle size={12} className="absolute text-[#064e3b] opacity-0 peer-checked:opacity-100 transition-all pointer-events-none" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/90 group-hover:text-[#d4af37] transition-colors leading-none">{course.name}</p>
                    <p className="text-[11px] text-emerald-400/80 mt-1">{course.schedule} • {course.term}</p>
                  </div>
                </label>
              ))}
              {courses.length === 0 && <p className="text-white/40 text-xs italic text-center py-2">No courses available.</p>}
            </div>
          </div>

          {editing && form.academicHistory && form.academicHistory.length > 0 && (
            <div className="pt-2">
              <label className="block text-sm font-medium text-white/80 mb-2">Academic History</label>
              <div className="space-y-2">
                {form.academicHistory.map((term, idx) => (
                  <div key={idx} className="bg-black/40 border border-[#d4af37]/20 p-3 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="text-[#d4af37] font-semibold text-sm">{term.term}</p>
                      <p className="text-white/50 text-xs">{term.enrolledCourseIds.length} courses enrolled</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded font-bold ${term.status === 'Active' ? 'bg-emerald-400/20 text-emerald-400' : 'bg-white/10 text-white/50'}`}>
                      {term.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence>
            {saved && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 text-emerald-400 text-sm bg-emerald-400/10 border border-emerald-400/20 rounded-xl px-4 py-3">
                <CheckCircle size={16} /> Saved successfully!
              </motion.div>
            )}
          </AnimatePresence>
          <SubmitBtn label={editing ? 'Save Changes' : 'Add Student'} />
        </form>
      </SlideModal>

      {/* ── Monthly Fee Matrix Popover ── */}
      <AnimatePresence>
        {feeStudent && (
          <MonthlyFeeGrid
            student={feeStudent}
            onClose={() => setFeeStudent(null)}
            onSave={handleSaveFees}
          />
        )}
      </AnimatePresence>

      <StudentDossier student={viewingDossier} onClose={() => setViewingDossier(null)} />
    </div>
  );
}
