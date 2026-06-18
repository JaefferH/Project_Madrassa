import { useDataStore } from '../../store/useDataStore';
import { useAppStore } from '../../store/useAppStore';
import { Download } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MySalaryLedger() {
  const { currentUser } = useAppStore();
  const { teachers } = useDataStore();

  const teacher = teachers.find(t => t.id === currentUser?.id);

  // Mock salary history
  const history = [
    { month: 'March 2026', amount: teacher?.baseSalary || 0, status: 'Paid', date: '2026-03-30', ref: 'TRX-8932' },
    { month: 'February 2026', amount: teacher?.baseSalary || 0, status: 'Paid', date: '2026-02-28', ref: 'TRX-8123' },
    { month: 'January 2026', amount: teacher?.baseSalary || 0, status: 'Paid', date: '2026-01-30', ref: 'TRX-7456' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-slate-500 font-medium">Base Salary</p>
          <h2 className="text-4xl font-bold text-slate-800 mt-1">${teacher?.baseSalary.toLocaleString()}</h2>
        </div>
        <button className="flex items-center gap-2 bg-slate-800 text-white px-6 py-3 rounded-xl hover:bg-slate-700 transition-colors shadow-sm font-bold">
          <Download size={20} />
          <span>Download Statement</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-800">Payment History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="p-4 font-semibold">Month</th>
                <th className="p-4 font-semibold">Payment Date</th>
                <th className="p-4 font-semibold">Reference</th>
                <th className="p-4 font-semibold">Amount</th>
                <th className="p-4 font-semibold text-center">Status</th>
                <th className="p-4 font-semibold text-center">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {history.map((record, idx) => (
                <motion.tr 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  key={idx} 
                  className="border-b border-slate-100 hover:bg-slate-50/50"
                >
                  <td className="p-4 font-semibold text-slate-800">{record.month}</td>
                  <td className="p-4 text-slate-600">{record.date}</td>
                  <td className="p-4 text-sm text-slate-500">{record.ref}</td>
                  <td className="p-4 font-bold text-slate-800">${record.amount}</td>
                  <td className="p-4 text-center">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                      {record.status}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button className="text-primary hover:text-primary-dark hover:underline font-medium text-sm">
                      View
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
