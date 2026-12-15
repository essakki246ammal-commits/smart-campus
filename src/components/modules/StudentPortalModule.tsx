import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  Lock,
  LogOut
} from 'lucide-react';
import { CampusState, FeePayment, ToastMessage } from '../../types/campus';
import { computeGrade, formatCurrency, generateId } from '../../utils/academic';
import { Avatar } from '../ui/Avatar';

interface StudentPortalModuleProps {
  state: CampusState;
  onLoginStudent: (studentId: string | null) => void;
  onRecordPayment: (payment: FeePayment) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const StudentPortalModule: React.FC<StudentPortalModuleProps> = ({
  state,
  onLoginStudent,
  onRecordPayment,
  onToast
}) => {
  const [identifier, setIdentifier] = useState('CSE2401');
  const [passcode, setPasscode] = useState('smart123');
  const [portalTab, setPortalTab] = useState<'overview' | 'marks' | 'fees' | 'timetable'>('overview');

  const activeStudent = useMemo(
    () => state.students.find((s) => s.id === state.loggedInStudentId) ?? null,
    [state.students, state.loggedInStudentId]
  );

  const studentMarks = useMemo(() => {
    if (!activeStudent) return [];
    return state.marks.filter((m) => m.studentId === activeStudent.id);
  }, [activeStudent, state.marks]);

  const studentPayments = useMemo(() => {
    if (!activeStudent) return [];
    return state.feePayments.filter((p) => p.studentId === activeStudent.id);
  }, [activeStudent, state.feePayments]);

  const studentAttendanceLogs = useMemo(() => {
    if (!activeStudent) return [];
    return state.attendance.filter((a) => a.studentId === activeStudent.id);
  }, [activeStudent, state.attendance]);

  const studentTimetable = useMemo(() => {
    if (!activeStudent) return [];
    return state.timetable.filter(
      (t) => t.department === activeStudent.department && t.year === activeStudent.year
    );
  }, [activeStudent, state.timetable]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const q = identifier.trim().toLowerCase();
    const matched = state.students.find(
      (s) => s.rollNumber.toLowerCase() === q || s.email.toLowerCase() === q
    );

    if (!matched) {
      onToast({
        type: 'error',
        title: 'Student not found',
        message: 'Check the Roll Number or college email address and try again.'
      });
      return;
    }

    if (passcode.trim().length < 4) {
      onToast({
        type: 'error',
        title: 'Invalid passcode',
        message: 'Enter your student portal passcode (demo passcode: smart123).'
      });
      return;
    }

    onLoginStudent(matched.id);
    onToast({
      type: 'success',
      title: `Signed in as ${matched.name}`,
      message: `${matched.rollNumber} · ${matched.department} Year ${matched.year}`
    });
  };

  const handlePayBalance = () => {
    if (!activeStudent) return;
    const balance = Math.max(0, activeStudent.totalFee - activeStudent.paidFee);
    if (balance <= 0) return;

    const payment: FeePayment = {
      id: generateId('pay'),
      receiptNumber: `RCP-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      rollNumber: activeStudent.rollNumber,
      department: activeStudent.department,
      amount: balance,
      paymentDate: new Date().toISOString().slice(0, 10),
      method: 'Online Portal',
      category: 'Tuition Fee',
      status: 'Completed',
      remarks: 'Self-service online fee settlement'
    };

    onRecordPayment(payment);
    onToast({
      type: 'success',
      title: 'Fee payment completed',
      message: `Receipt ${payment.receiptNumber} generated for ${formatCurrency(balance)}.`
    });
  };

  if (!activeStudent) {
    const demoStudents = state.students.slice(0, 3);
    return (
      <div className="max-w-4xl mx-auto py-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                Student Self-Service Login
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Access personal attendance, semester marks, fees, and weekly timetable
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Roll Number or College Email
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. CSE2401 or aarav.sharma@smartcampus.edu"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Portal Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Any valid student Roll Number works with demo passcode <span className="font-mono">smart123</span>.
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 rounded-xl transition-colors"
            >
              Sign In to Student Portal
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white">
              Quick Student Demo Accounts
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Click any profile below to preview their personal dashboard immediately.
            </p>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {demoStudents.map((stu) => (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => {
                    onLoginStudent(stu.id);
                    onToast({
                      type: 'success',
                      title: `Welcome, ${stu.name}`,
                      message: `Signed into ${stu.department} Year ${stu.year} portal.`
                    });
                  }}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={stu.name} src={stu.photoUrl} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {stu.name}
                      </p>
                      <p className="text-xs font-mono text-slate-500">
                        {stu.rollNumber} · {stu.department}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                    Open
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pendingFee = Math.max(0, activeStudent.totalFee - activeStudent.paidFee);

  return (
    <div className="space-y-6">
      {/* Personal Profile Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Avatar name={activeStudent.name} src={activeStudent.photoUrl} size="xl" />
          <div>
            <p className="text-xs font-mono text-blue-600 dark:text-blue-400 font-semibold">
              {activeStudent.rollNumber} · {activeStudent.department} · Year {activeStudent.year} (Sem {activeStudent.semester})
            </p>
            <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white mt-0.5">
              Welcome back, {activeStudent.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {activeStudent.email} · {activeStudent.phone}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onLoginStudent(null);
            onToast({ type: 'info', title: 'Signed out', message: 'Returned to Student Portal login.' });
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 self-start md:self-center"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Switch / Sign Out</span>
        </button>
      </section>

      {/* Personal Metrics */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <ClipboardCheck className="h-4 w-4 text-blue-600" />
            <span>Attendance Percentage</span>
          </p>
          <p className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {activeStudent.attendanceRate}%
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileSpreadsheet className="h-4 w-4 text-violet-600" />
            <span>Cumulative GPA</span>
          </p>
          <p className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {activeStudent.gpa.toFixed(2)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <CreditCard className="h-4 w-4 text-blue-600" />
            <span>Fee Status</span>
          </p>
          <p className="mt-2 text-2xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {pendingFee === 0 ? 'Paid in Full' : `${formatCurrency(pendingFee)} Due`}
          </p>
        </div>
      </section>

      {/* Portal Sub-Tabs */}
      <div className="inline-flex flex-wrap items-center p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl">
        {[
          { id: 'overview', label: 'Attendance Details' },
          { id: 'marks', label: 'Marks & Results' },
          { id: 'fees', label: 'Fee Status & Receipts' },
          { id: 'timetable', label: 'My Timetable' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPortalTab(t.id as typeof portalTab)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              portalTab === t.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Portal Sub-View Content */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {portalTab === 'overview' && (
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Recent Attendance Sessions
              </h3>
              <span className="text-xs font-mono text-slate-500">
                Minimum required: {state.settings.attendanceThreshold}%
              </span>
            </div>
            {studentAttendanceLogs.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {studentAttendanceLogs.map((log) => (
                  <div key={log.id} className="px-4 py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{log.subject}</p>
                      <p className="text-xs font-mono text-slate-500">
                        {log.date} · Marked by {log.markedBy}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        log.status === 'Present'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : log.status === 'Late'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Overall attendance stands at {activeStudent.attendanceRate}%. No individual session logs recorded yet this week.
              </p>
            )}
          </div>
        )}

        {portalTab === 'marks' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Subject</th>
                  <th className="py-3 px-4 text-right">Internal (40)</th>
                  <th className="py-3 px-4 text-right">External (60)</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-6 text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {studentMarks.map((m) => {
                  const grade = computeGrade(m.internalMarks, m.externalMarks);
                  return (
                    <tr key={m.id}>
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-slate-900 dark:text-white">{m.subjectName}</p>
                        <p className="text-xs font-mono text-slate-500">{m.subjectCode}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">{m.internalMarks}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">{m.externalMarks}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold">{grade.total}</td>
                      <td className="py-3.5 px-6 text-right font-mono font-bold text-blue-600 dark:text-blue-400">
                        {grade.letter}
                      </td>
                    </tr>
                  );
                })}
                {studentMarks.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                      Semester marks have not been published yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {portalTab === 'fees' && (
          <div className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Annual Tuition Summary</p>
                <p className="text-base font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  Paid {formatCurrency(activeStudent.paidFee)} of {formatCurrency(activeStudent.totalFee)}
                </p>
              </div>
              {pendingFee > 0 ? (
                <button
                  type="button"
                  onClick={handlePayBalance}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>Pay Remaining {formatCurrency(pendingFee)}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>All Dues Cleared</span>
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {studentPayments.map((pay) => (
                <div key={pay.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {pay.receiptNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      {pay.category} · {pay.method} · {pay.paymentDate}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(pay.amount)}
                  </span>
                </div>
              ))}
              {studentPayments.length === 0 && (
                <p className="p-6 text-center text-xs text-slate-500">No payment receipts found yet.</p>
              )}
            </div>
          </div>
        )}

        {portalTab === 'timetable' && (
          <div className="p-6 space-y-3">
            <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-blue-600" />
              <span>
                Weekly Schedule — {activeStudent.department} Year {activeStudent.year}
              </span>
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {studentTimetable.map((slot) => (
                <div key={slot.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {slot.day} · {slot.timeSlot}
                    </p>
                    <p className="text-xs text-slate-500">
                      {slot.subjectCode} {slot.subjectName} · {slot.facultyName}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                    {slot.room} ({slot.sessionType})
                  </span>
                </div>
              ))}
              {studentTimetable.length === 0 && (
                <p className="p-6 text-center text-xs text-slate-500">
                  No weekly classes configured for {activeStudent.department} Year {activeStudent.year} yet.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
