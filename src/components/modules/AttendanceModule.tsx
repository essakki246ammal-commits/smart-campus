import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Save,
  Search,
  X
} from 'lucide-react';
import {
  AcademicYear,
  AttendanceRecord,
  AttendanceStatus,
  CampusState,
  DepartmentCode,
  ToastMessage
} from '../../types/campus';
import { exportCsv, generateId } from '../../utils/academic';
import { Avatar } from '../ui/Avatar';

interface AttendanceModuleProps {
  state: CampusState;
  onSaveDailyAttendance: (records: AttendanceRecord[], affectedStudentIds: string[]) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const DEPARTMENTS: DepartmentCode[] = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

const SUBJECT_SUGGESTIONS: Record<DepartmentCode, string[]> = {
  CSE: ['CS301 Distributed Systems', 'CS302 Design & Analysis of Algorithms', 'CS204 Database Systems'],
  ECE: ['EC402 CMOS VLSI Design', 'EC305 Embedded Firmware', 'EC401 Microwave Engineering'],
  EEE: ['EE201 Circuit Theory', 'EE302 Power Systems', 'EE408 Smart Grid Control'],
  Mechanical: ['ME401 Thermal Systems', 'ME304 Kinematics & Robotics'],
  Civil: ['CE301 Structural Analysis', 'CE202 Fluid Mechanics']
};

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  state,
  onSaveDailyAttendance,
  onToast
}) => {
  const [tab, setTab] = useState<'daily' | 'reports'>('daily');
  const [date, setDate] = useState('2026-12-15');
  const [department, setDepartment] = useState<DepartmentCode>('CSE');
  const [year, setYear] = useState<'All' | AcademicYear>('All');
  const [subject, setSubject] = useState(SUBJECT_SUGGESTIONS.CSE[0]);

  const [reportDept, setReportDept] = useState<'All' | DepartmentCode>('All');
  const [reportQuery, setReportQuery] = useState('');
  const [onlyShortage, setOnlyShortage] = useState(false);

  const matchingStudents = useMemo(() => {
    return state.students.filter(
      (s) => s.department === department && (year === 'All' || s.year === year)
    );
  }, [state.students, department, year]);

  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    matchingStudents.forEach((student) => {
      const existing = state.attendance.find(
        (rec) =>
          rec.date === date &&
          rec.studentId === student.id &&
          rec.subject === subject
      );
      next[student.id] = existing?.status ?? 'Present';
    });
    setDraftStatuses(next);
  }, [matchingStudents, state.attendance, date, subject]);

  const handleDepartmentChange = (dept: DepartmentCode) => {
    setDepartment(dept);
    setSubject(SUBJECT_SUGGESTIONS[dept][0]);
  };

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    matchingStudents.forEach((s) => {
      next[s.id] = 'Present';
    });
    setDraftStatuses(next);
  };

  const handleSave = () => {
    if (matchingStudents.length === 0) {
      onToast({
        type: 'error',
        title: 'No students selected',
        message: 'Choose a department and year with enrolled students first.'
      });
      return;
    }

    const hod =
      state.departments.find((d) => d.id === department)?.hodName ?? 'Department Faculty';

    const records: AttendanceRecord[] = matchingStudents.map((s) => ({
      id: generateId('att'),
      date,
      department,
      year: s.year,
      subject,
      studentId: s.id,
      status: draftStatuses[s.id] ?? 'Present',
      markedBy: hod
    }));

    onSaveDailyAttendance(
      records,
      matchingStudents.map((s) => s.id)
    );

    const presentCount = records.filter((r) => r.status === 'Present').length;
    onToast({
      type: 'success',
      title: 'Attendance saved',
      message: `${presentCount}/${records.length} students marked Present for ${subject} on ${date}.`
    });
  };

  const dailySummary = useMemo(() => {
    const values = matchingStudents.map((s) => draftStatuses[s.id] ?? 'Present');
    return {
      total: values.length,
      present: values.filter((v) => v === 'Present').length,
      absent: values.filter((v) => v === 'Absent').length,
      late: values.filter((v) => v === 'Late').length
    };
  }, [matchingStudents, draftStatuses]);

  const reportStudents = useMemo(() => {
    const q = reportQuery.trim().toLowerCase();
    return state.students
      .filter((s) => {
        const matchesDept = reportDept === 'All' || s.department === reportDept;
        const matchesThreshold =
          !onlyShortage || s.attendanceRate < state.settings.attendanceThreshold;
        const matchesQ =
          !q || s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
        return matchesDept && matchesThreshold && matchesQ;
      })
      .sort((a, b) => a.attendanceRate - b.attendanceRate);
  }, [state.students, state.settings.attendanceThreshold, reportDept, onlyShortage, reportQuery]);

  const handleExportReport = () => {
    exportCsv(
      `smartcampus-attendance-report-${date}.csv`,
      ['Roll Number', 'Student Name', 'Department', 'Year', 'Attendance %', 'Eligibility Status'],
      reportStudents.map((s) => [
        s.rollNumber,
        s.name,
        s.department,
        s.year,
        `${s.attendanceRate}%`,
        s.attendanceRate >= state.settings.attendanceThreshold ? 'Eligible' : 'Shortage Warning'
      ])
    );
    onToast({
      type: 'success',
      title: 'Attendance report exported',
      message: `Downloaded CSV for ${reportStudents.length} students.`
    });
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setTab('daily')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'daily'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Daily Attendance Register
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'reports'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Attendance Reports & Percentages
          </button>
        </div>

        {tab === 'reports' && (
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV Report</span>
          </button>
        )}
      </div>

      {tab === 'daily' ? (
        <>
          {/* Daily Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Session Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => handleDepartmentChange(e.target.value as DepartmentCode)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Academic Year
              </label>
              <select
                value={year}
                onChange={(e) =>
                  setYear(e.target.value === 'All' ? 'All' : (Number(e.target.value) as AcademicYear))
                }
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="All">All Years</option>
                {[1, 2, 3, 4].map((y) => (
                  <option key={y} value={y}>
                    Year {y}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Course / Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {SUBJECT_SUGGESTIONS[department].map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Marking Roster */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Roster ({dailySummary.total})
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  Present: {dailySummary.present}
                </span>
                <span className="text-red-600 dark:text-red-400 font-mono tabular-nums">
                  Absent: {dailySummary.absent}
                </span>
                <span className="text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                  Late: {dailySummary.late}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={markAllPresent}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Attendance</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {matchingStudents.map((student) => {
                const status = draftStatuses[student.id] ?? 'Present';
                return (
                  <div
                    key={student.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={student.name} src={student.photoUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {student.name}
                        </p>
                        <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {student.rollNumber} · Year {student.year} · Overall {student.attendanceRate}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((option) => {
                        const active = status === option;
                        const activeStyle =
                          option === 'Present'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : option === 'Absent'
                              ? 'bg-red-600 text-white border-red-600'
                              : 'bg-amber-600 text-white border-amber-600';

                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() =>
                              setDraftStatuses((prev) => ({ ...prev, [student.id]: option }))
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                              active
                                ? activeStyle
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {option === 'Present' && <Check className="h-3.5 w-3.5" />}
                            {option === 'Absent' && <X className="h-3.5 w-3.5" />}
                            {option === 'Late' && <Clock className="h-3.5 w-3.5" />}
                            <span>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {matchingStudents.length === 0 && (
                <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                  No students enrolled in {department} {year !== 'All' ? `Year ${year}` : ''}.
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Reports Tab */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={reportQuery}
                  onChange={(e) => setReportQuery(e.target.value)}
                  placeholder="Search student or roll no..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <select
                value={reportDept}
                onChange={(e) => setReportDept(e.target.value as 'All' | DepartmentCode)}
                className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyShortage}
                onChange={(e) => setOnlyShortage(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Only below {state.settings.attendanceThreshold}% threshold</span>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Student</th>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Attendance Bar</th>
                  <th className="py-3 px-4 text-right">Percentage</th>
                  <th className="py-3 px-6 text-right">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {reportStudents.map((s) => {
                  const isShortage = s.attendanceRate < state.settings.attendanceThreshold;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-6 font-medium text-slate-900 dark:text-white">
                        {s.name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                        {s.rollNumber}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                        {s.department} · Year {s.year}
                      </td>
                      <td className="py-3.5 px-4 w-48">
                        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isShortage ? 'bg-amber-500' : 'bg-blue-600'
                            }`}
                            style={{ width: `${s.attendanceRate}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {s.attendanceRate}%
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        {isShortage ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>Shortage Warning</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Eligible</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
