import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Receipt,
  Search
} from 'lucide-react';
import {
  CampusState,
  DepartmentCode,
  FeePayment,
  FeeStatus,
  Student,
  ToastMessage
} from '../../types/campus';
import { exportCsv, formatCurrency, generateId } from '../../utils/academic';
import { Modal } from '../ui/Modal';

interface FeesModuleProps {
  state: CampusState;
  onRecordPayment: (payment: FeePayment) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const FeesModule: React.FC<FeesModuleProps> = ({
  state,
  onRecordPayment,
  onToast
}) => {
  const [tab, setTab] = useState<'ledger' | 'history'>('ledger');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<'All' | DepartmentCode>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | FeeStatus>('All');

  const [payingStudent, setPayingStudent] = useState<Student | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<FeePayment['method']>('Online Portal');
  const [payCategory, setPayCategory] = useState<FeePayment['category']>('Tuition Fee');
  const [payRemarks, setPayRemarks] = useState('');

  const [receiptModal, setReceiptModal] = useState<FeePayment | null>(null);

  const summary = useMemo(() => {
    const totalBilled = state.students.reduce((acc, s) => acc + s.totalFee, 0);
    const totalCollected = state.students.reduce((acc, s) => acc + s.paidFee, 0);
    const pending = Math.max(0, totalBilled - totalCollected);
    const paidCount = state.students.filter((s) => s.feeStatus === 'Paid').length;
    return { totalBilled, totalCollected, pending, paidCount };
  }, [state.students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      const mDept = deptFilter === 'All' || s.department === deptFilter;
      const mStatus = statusFilter === 'All' || s.feeStatus === statusFilter;
      const mQuery =
        !q || s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
      return mDept && mStatus && mQuery;
    });
  }, [state.students, search, deptFilter, statusFilter]);

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.feePayments.filter((p) => {
      const mDept = deptFilter === 'All' || p.department === deptFilter;
      const mQuery =
        !q ||
        p.studentName.toLowerCase().includes(q) ||
        p.rollNumber.toLowerCase().includes(q) ||
        p.receiptNumber.toLowerCase().includes(q);
      return mDept && mQuery;
    });
  }, [state.feePayments, search, deptFilter]);

  const openPaymentModal = (student: Student) => {
    const balance = Math.max(0, student.totalFee - student.paidFee);
    setPayingStudent(student);
    setPayAmount(balance);
    setPayMethod('Online Portal');
    setPayCategory('Tuition Fee');
    setPayRemarks(`Semester fee settlement for ${student.rollNumber}`);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingStudent) return;
    const balance = Math.max(0, payingStudent.totalFee - payingStudent.paidFee);
    const amount = Number(payAmount);
    if (!amount || amount <= 0 || amount > balance) {
      onToast({
        type: 'error',
        title: 'Invalid payment amount',
        message: `Enter an amount between $1 and ${formatCurrency(balance)}.`
      });
      return;
    }

    const receipt: FeePayment = {
      id: generateId('pay'),
      receiptNumber: `RCP-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      studentId: payingStudent.id,
      studentName: payingStudent.name,
      rollNumber: payingStudent.rollNumber,
      department: payingStudent.department,
      amount,
      paymentDate: new Date().toISOString().slice(0, 10),
      method: payMethod,
      category: payCategory,
      status: 'Completed',
      remarks: payRemarks.trim() || 'Academic fee payment'
    };

    onRecordPayment(receipt);
    onToast({
      type: 'success',
      title: 'Payment recorded',
      message: `${formatCurrency(amount)} received for ${payingStudent.name} (${receipt.receiptNumber}).`
    });
    setPayingStudent(null);
    setReceiptModal(receipt);
  };

  const handleExportLedger = () => {
    exportCsv(
      'smartcampus-fee-ledger.csv',
      ['Roll No', 'Student', 'Department', 'Total Fee', 'Paid Fee', 'Balance', 'Status'],
      filteredStudents.map((s) => [
        s.rollNumber,
        s.name,
        s.department,
        s.totalFee,
        s.paidFee,
        Math.max(0, s.totalFee - s.paidFee),
        s.feeStatus
      ])
    );
    onToast({
      type: 'success',
      title: 'Fee ledger exported',
      message: 'Downloaded student fee CSV.'
    });
  };

  return (
    <div className="space-y-6">
      {/* Fee Summary Strip */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Fee Billed</p>
          <p className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(summary.totalBilled)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Collected</p>
          <p className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {formatCurrency(summary.totalCollected)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Dues</p>
          <p className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {formatCurrency(summary.pending)}
          </p>
        </div>
      </section>

      {/* Tabs + Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('ledger')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'ledger'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Student Fee Ledger
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'history'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Fee History & Payment Records ({state.feePayments.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or receipt..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value as 'All' | DepartmentCode)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="All">All Depts</option>
            {(['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'] as DepartmentCode[]).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {tab === 'ledger' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | FeeStatus)}
              className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partial">Partial</option>
              <option value="Pending">Pending</option>
            </select>
          )}

          <button
            type="button"
            onClick={handleExportLedger}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {tab === 'ledger' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Student</th>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4 text-right">Total Fee</th>
                  <th className="py-3 px-4 text-right">Paid</th>
                  <th className="py-3 px-4 text-right">Pending</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredStudents.map((student) => {
                  const balance = Math.max(0, student.totalFee - student.paidFee);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-white">
                        {student.name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {student.rollNumber}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        {student.department} · Yr {student.year}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatCurrency(student.totalFee)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
                        {formatCurrency(student.paidFee)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(balance)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            student.feeStatus === 'Paid'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : student.feeStatus === 'Partial'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {student.feeStatus === 'Paid' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          <span>{student.feeStatus}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        {balance > 0 ? (
                          <button
                            type="button"
                            onClick={() => openPaymentModal(student)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            <span>Record Payment</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Cleared</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Receipt No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-6 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-6 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {pay.receiptNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900 dark:text-white">{pay.studentName}</p>
                      <p className="text-xs font-mono text-slate-500">
                        {pay.rollNumber} · {pay.department}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 dark:text-slate-300">
                      {pay.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {pay.method}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-400">
                      {pay.paymentDate}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => setReceiptModal(pay)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(payingStudent)}
        onClose={() => setPayingStudent(null)}
        title="Record Fee Payment"
        subtitle={
          payingStudent
            ? `${payingStudent.name} (${payingStudent.rollNumber}) · Balance: ${formatCurrency(
                Math.max(0, payingStudent.totalFee - payingStudent.paidFee)
              )}`
            : undefined
        }
        maxWidth="md"
      >
        {payingStudent && (
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                required
                min={1}
                max={Math.max(1, payingStudent.totalFee - payingStudent.paidFee)}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Fee Category
                </label>
                <select
                  value={payCategory}
                  onChange={(e) => setPayCategory(e.target.value as FeePayment['category'])}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Tuition Fee">Tuition Fee</option>
                  <option value="Semester & Exam Fee">Semester & Exam Fee</option>
                  <option value="Lab & Library Fee">Lab & Library Fee</option>
                  <option value="Hostel Fee">Hostel Fee</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Payment Mode
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as FeePayment['method'])}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="Online Portal">Online Portal</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="Demand Draft">Demand Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Remarks
              </label>
              <input
                type="text"
                value={payRemarks}
                onChange={(e) => setPayRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPayingStudent(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
              >
                Confirm Payment
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title="Official Fee Receipt"
        subtitle={state.settings.institutionName}
        maxWidth="md"
      >
        {receiptModal && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Receipt Number</p>
                <p className="font-mono font-bold text-slate-900 dark:text-white">
                  {receiptModal.receiptNumber}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Payment Date</p>
                <p className="font-mono text-slate-900 dark:text-white">{receiptModal.paymentDate}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Student Name</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {receiptModal.studentName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Roll Number</span>
                <span className="font-mono text-slate-900 dark:text-white">
                  {receiptModal.rollNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Department</span>
                <span className="text-slate-900 dark:text-white">{receiptModal.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Category</span>
                <span className="text-slate-900 dark:text-white">{receiptModal.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Method</span>
                <span className="text-slate-900 dark:text-white">{receiptModal.method}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-800 text-base">
                <span className="font-semibold text-slate-900 dark:text-white">Amount Paid</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(receiptModal.amount)}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
              Remarks: {receiptModal.remarks}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};
