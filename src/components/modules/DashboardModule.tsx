import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  Users
} from 'lucide-react';
import { CampusState, DepartmentCode, NavModuleId } from '../../types/campus';
import { formatCurrency } from '../../utils/academic';

interface DashboardModuleProps {
  state: CampusState;
  onNavigate: (module: NavModuleId) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({ state, onNavigate }) => {
  const [chartMetric, setChartMetric] = useState<'attendance' | 'gpa'>('attendance');
  const [hoveredDept, setHoveredDept] = useState<DepartmentCode | null>(null);

  const stats = useMemo(() => {
    const totalStudents = state.students.length;
    const activeStudents = state.students.filter((s) => s.status === 'Active').length;
    const totalFaculty = state.faculty.length;
    const totalDepartments = state.departments.length;

    const avgAttendance =
      totalStudents > 0
        ? Math.round(state.students.reduce((acc, s) => acc + s.attendanceRate, 0) / totalStudents)
        : 0;
    const lowAttendanceCount = state.students.filter(
      (s) => s.attendanceRate < state.settings.attendanceThreshold
    ).length;

    const totalBilled = state.students.reduce((acc, s) => acc + s.totalFee, 0);
    const totalCollected = state.students.reduce((acc, s) => acc + s.paidFee, 0);
    const totalPending = Math.max(0, totalBilled - totalCollected);
    const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

    return {
      totalStudents,
      activeStudents,
      totalFaculty,
      totalDepartments,
      avgAttendance,
      lowAttendanceCount,
      totalBilled,
      totalCollected,
      totalPending,
      collectionRate
    };
  }, [state]);

  const deptAnalytics = useMemo(() => {
    return state.departments.map((dept) => {
      const deptStudents = state.students.filter((s) => s.department === dept.id);
      const count = deptStudents.length;
      const avgAtt =
        count > 0
          ? Math.round(deptStudents.reduce((acc, s) => acc + s.attendanceRate, 0) / count)
          : 0;
      const avgGpa =
        count > 0
          ? Number((deptStudents.reduce((acc, s) => acc + s.gpa, 0) / count).toFixed(2))
          : 0;
      const billed = deptStudents.reduce((acc, s) => acc + s.totalFee, 0);
      const collected = deptStudents.reduce((acc, s) => acc + s.paidFee, 0);
      const feePct = billed > 0 ? Math.round((collected / billed) * 100) : 0;

      return {
        code: dept.id,
        shortName: dept.shortName,
        name: dept.name,
        studentCount: count,
        avgAttendance: avgAtt,
        avgGpa,
        billed,
        collected,
        feePct
      };
    });
  }, [state]);

  const upcomingExams = useMemo(
    () => state.examSchedules.filter((e) => e.status === 'Upcoming').slice(0, 5),
    [state.examSchedules]
  );

  // Donut stroke math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const collectedDash = (stats.collectionRate / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* KPI Strip — single unified container with hairline dividers */}
      <section
        aria-label="Key Institution Metrics"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800"
      >
        <button
          type="button"
          onClick={() => onNavigate('students')}
          className="p-6 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors rounded-t-2xl sm:rounded-tr-none sm:rounded-l-2xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Students
            </span>
            <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {stats.totalStudents}
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {stats.activeStudents} active
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 group-hover:text-blue-600 dark:group-hover:text-blue-400">
            <span>Manage student directory</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('faculty')}
          className="p-6 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Faculty
            </span>
            <Users className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {stats.totalFaculty}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Across {stats.totalDepartments} departments
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 group-hover:text-violet-600 dark:group-hover:text-violet-400">
            <span>View faculty allocations</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="p-6 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Attendance Overview
            </span>
            <ClipboardCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {stats.avgAttendance}%
            </span>
            <span
              className={`text-xs font-medium ${
                stats.lowAttendanceCount > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {stats.lowAttendanceCount} below {state.settings.attendanceThreshold}%
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 group-hover:text-blue-600 dark:group-hover:text-blue-400">
            <span>Mark daily attendance</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('fees')}
          className="p-6 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors rounded-b-2xl sm:rounded-bl-none sm:rounded-r-2xl group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Fee Collection
            </span>
            <CreditCard className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-display font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {formatCurrency(stats.totalCollected)}
            </span>
            <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
              {stats.collectionRate}% collected
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 group-hover:text-violet-600 dark:group-hover:text-violet-400">
            <span>{formatCurrency(stats.totalPending)} pending dues</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </button>
      </section>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Performance & Attendance Bar Chart */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Department Performance & Attendance
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live averages across {stats.totalDepartments} engineering branches
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setChartMetric('attendance')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  chartMetric === 'attendance'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Attendance %
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('gpa')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  chartMetric === 'gpa'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Average GPA
              </button>
            </div>
          </div>

          <div className="mt-6">
            <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-56 pt-6 pb-2 border-b border-slate-100 dark:border-slate-800">
              {deptAnalytics.map((dept) => {
                const value = chartMetric === 'attendance' ? dept.avgAttendance : dept.avgGpa;
                const heightPct =
                  chartMetric === 'attendance'
                    ? Math.max(12, value)
                    : Math.max(12, Math.round((value / 10) * 100));
                const isHovered = hoveredDept === dept.code;

                return (
                  <div
                    key={dept.code}
                    onMouseEnter={() => setHoveredDept(dept.code)}
                    onMouseLeave={() => setHoveredDept(null)}
                    className="flex flex-col items-center h-full justify-end group cursor-default"
                  >
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200 mb-2">
                      {chartMetric === 'attendance' ? `${value}%` : value.toFixed(2)}
                    </span>
                    <div className="w-full max-w-[52px] h-full flex items-end bg-slate-100/80 dark:bg-slate-800/60 rounded-t-xl overflow-hidden">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-xl transition-all duration-300 ${
                          chartMetric === 'attendance'
                            ? isHovered
                              ? 'bg-blue-700'
                              : 'bg-gradient-to-t from-blue-600 to-indigo-500'
                            : isHovered
                              ? 'bg-violet-700'
                              : 'bg-gradient-to-t from-violet-600 to-blue-500'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-5 gap-3 sm:gap-5 pt-3">
              {deptAnalytics.map((dept) => (
                <div key={dept.code} className="text-center">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {dept.shortName}
                  </p>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {dept.studentCount} students
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Fee Collection Statistics */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Fee Collection Statistics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Academic Year {state.settings.academicYear}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              Open Ledger
            </button>
          </div>

          <div className="my-5 flex items-center gap-6">
            <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128" aria-hidden="true">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="url(#feeGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${collectedDash} ${circumference}`}
                />
                <defs>
                  <linearGradient id="feeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {stats.collectionRate}%
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Collected</span>
              </div>
            </div>

            <div className="flex-1 space-y-3 min-w-0">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Collected Revenue</p>
                <p className="text-lg font-display font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(stats.totalCollected)}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">Pending Dues</p>
                <p className="text-base font-display font-semibold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {formatCurrency(stats.totalPending)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            {deptAnalytics.map((d) => (
              <div key={d.code} className="flex items-center gap-3">
                <span className="w-12 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
                  {d.shortName}
                </span>
                <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-violet-600 rounded-full transition-all duration-300"
                    style={{ width: `${d.feePct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {d.feePct}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Activities + Upcoming Exam Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Recent Activities
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest academic, fee, and directory updates
              </p>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {state.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="px-6 py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {act.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                    {act.detail}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="block text-xs font-medium text-blue-600 dark:text-blue-400">
                    {act.category}
                  </span>
                  <span className="block text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
                    {act.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Upcoming Examinations
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scheduled assessments across departments
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              View All Exams
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Subject</th>
                  <th className="py-3 px-4">Dept</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-6 text-right">Venue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {upcomingExams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-6">
                      <p className="font-medium text-slate-900 dark:text-white">{exam.subject}</p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {exam.code} · Sem {exam.semester}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {exam.department}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>{exam.date}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-right text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {exam.venue}
                    </td>
                  </tr>
                ))}
                {upcomingExams.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-sm text-slate-500">
                      No upcoming examinations scheduled.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
