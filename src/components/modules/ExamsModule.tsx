import React, { useMemo, useState } from 'react';
import { Calendar, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import {
  CampusState,
  DepartmentCode,
  ExamSchedule,
  StudentMark,
  ToastMessage
} from '../../types/campus';
import { computeGrade, generateId } from '../../utils/academic';
import { Modal } from '../ui/Modal';

interface ExamsModuleProps {
  state: CampusState;
  onAddExam: (exam: ExamSchedule) => void;
  onDeleteExam: (examId: string) => void;
  onUpsertMark: (mark: StudentMark) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const ExamsModule: React.FC<ExamsModuleProps> = ({
  state,
  onAddExam,
  onDeleteExam,
  onUpsertMark,
  onToast
}) => {
  const [tab, setTab] = useState<'schedules' | 'marks' | 'results'>('schedules');
  const [deptFilter, setDeptFilter] = useState<'All' | DepartmentCode>('All');
  const [search, setSearch] = useState('');

  // Exam schedule modal
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [examForm, setExamForm] = useState({
    code: '',
    subject: '',
    department: 'CSE' as DepartmentCode,
    semester: 5,
    date: '2026-12-28',
    timeSlot: '09:30 - 12:30',
    venue: 'Examination Hall A-1',
    examType: 'End Semester' as ExamSchedule['examType']
  });

  // Mark entry modal
  const [markModalOpen, setMarkModalOpen] = useState(false);
  const [editingMarkId, setEditingMarkId] = useState<string | null>(null);
  const [markForm, setMarkForm] = useState({
    studentId: state.students[0]?.id ?? '',
    subjectCode: 'CS301',
    subjectName: 'Distributed Systems',
    semester: 5,
    internalMarks: 35,
    externalMarks: 52,
    credits: 4
  });

  const filteredSchedules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.examSchedules.filter((ex) => {
      const mDept = deptFilter === 'All' || ex.department === deptFilter;
      const mQ =
        !q ||
        ex.subject.toLowerCase().includes(q) ||
        ex.code.toLowerCase().includes(q) ||
        ex.venue.toLowerCase().includes(q);
      return mDept && mQ;
    });
  }, [state.examSchedules, deptFilter, search]);

  const filteredMarks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.marks.filter((mk) => {
      const student = state.students.find((s) => s.id === mk.studentId);
      const mDept = deptFilter === 'All' || mk.department === deptFilter;
      const mQ =
        !q ||
        mk.subjectName.toLowerCase().includes(q) ||
        mk.subjectCode.toLowerCase().includes(q) ||
        (student?.name.toLowerCase().includes(q) ?? false) ||
        (student?.rollNumber.toLowerCase().includes(q) ?? false);
      return mDept && mQ;
    });
  }, [state.marks, state.students, deptFilter, search]);

  const semesterResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students
      .filter((s) => {
        const mDept = deptFilter === 'All' || s.department === deptFilter;
        const mQ = !q || s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
        return mDept && mQ;
      })
      .map((student) => {
        const studentMarks = state.marks.filter((m) => m.studentId === student.id);
        const totalCredits = studentMarks.reduce((acc, m) => acc + m.credits, 0);
        const weighted = studentMarks.reduce(
          (acc, m) => acc + computeGrade(m.internalMarks, m.externalMarks).gradePoints * m.credits,
          0
        );
        const sgpa = totalCredits > 0 ? Number((weighted / totalCredits).toFixed(2)) : student.gpa;
        const allPassed =
          studentMarks.length === 0 ||
          studentMarks.every((m) => computeGrade(m.internalMarks, m.externalMarks).passed);
        return {
          student,
          subjectsCount: studentMarks.length,
          sgpa,
          standing: allPassed ? 'Pass' : 'Reappear'
        };
      });
  }, [state.students, state.marks, deptFilter, search]);

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.code.trim() || !examForm.subject.trim()) {
      onToast({
        type: 'error',
        title: 'Missing exam details',
        message: 'Subject code and subject name are required.'
      });
      return;
    }

    onAddExam({
      id: generateId('ex'),
      code: examForm.code.trim().toUpperCase(),
      subject: examForm.subject.trim(),
      department: examForm.department,
      semester: Number(examForm.semester),
      date: examForm.date,
      timeSlot: examForm.timeSlot,
      venue: examForm.venue.trim() || 'Main Examination Hall',
      maxMarks: 100,
      examType: examForm.examType,
      status: 'Upcoming'
    });
    onToast({
      type: 'success',
      title: 'Exam scheduled',
      message: `${examForm.code.toUpperCase()} added to examination calendar.`
    });
    setExamModalOpen(false);
  };

  const openMarkEditor = (mark?: StudentMark) => {
    if (mark) {
      setEditingMarkId(mark.id);
      setMarkForm({
        studentId: mark.studentId,
        subjectCode: mark.subjectCode,
        subjectName: mark.subjectName,
        semester: mark.semester,
        internalMarks: mark.internalMarks,
        externalMarks: mark.externalMarks,
        credits: mark.credits
      });
    } else {
      setEditingMarkId(null);
      setMarkForm({
        studentId: state.students[0]?.id ?? '',
        subjectCode: '',
        subjectName: '',
        semester: 5,
        internalMarks: 34,
        externalMarks: 50,
        credits: 4
      });
    }
    setMarkModalOpen(true);
  };

  const handleMarkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const student = state.students.find((s) => s.id === markForm.studentId);
    if (!student || !markForm.subjectCode.trim() || !markForm.subjectName.trim()) {
      onToast({
        type: 'error',
        title: 'Invalid mark entry',
        message: 'Please select a student and enter subject code and name.'
      });
      return;
    }

    const internal = Math.min(40, Math.max(0, Number(markForm.internalMarks)));
    const external = Math.min(60, Math.max(0, Number(markForm.externalMarks)));

    onUpsertMark({
      id: editingMarkId ?? generateId('mk'),
      studentId: student.id,
      subjectCode: markForm.subjectCode.trim().toUpperCase(),
      subjectName: markForm.subjectName.trim(),
      department: student.department,
      semester: Number(markForm.semester),
      internalMarks: internal,
      externalMarks: external,
      credits: Number(markForm.credits) || 4
    });

    onToast({
      type: 'success',
      title: 'Marks saved',
      message: `Updated ${markForm.subjectCode.toUpperCase()} scores for ${student.name}.`
    });
    setMarkModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl self-start">
          {[
            { id: 'schedules', label: 'Exam Schedules' },
            { id: 'marks', label: 'Internal & Subject Marks' },
            { id: 'results', label: 'Semester Results' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subject or student..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value as 'All' | DepartmentCode)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="All">All Departments</option>
            {(['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'] as DepartmentCode[]).map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {tab === 'schedules' && (
            <button
              type="button"
              onClick={() => setExamModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Schedule Exam</span>
            </button>
          )}

          {tab === 'marks' && (
            <button
              type="button"
              onClick={() => openMarkEditor()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>Enter Marks</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab Views */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {tab === 'schedules' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Course</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Assessment Type</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredSchedules.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-6">
                      <p className="font-semibold text-slate-900 dark:text-white">{exam.subject}</p>
                      <p className="text-xs font-mono text-slate-500">
                        {exam.code} · Sem {exam.semester}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {exam.department}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {exam.examType}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {exam.date} · {exam.timeSlot}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {exam.venue}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">
                      <span
                        className={
                          exam.status === 'Upcoming'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }
                      >
                        {exam.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteExam(exam.id);
                          onToast({
                            type: 'success',
                            title: 'Schedule removed',
                            message: `${exam.code} removed from exam schedule.`
                          });
                        }}
                        aria-label={`Delete ${exam.code}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'marks' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Student</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4 text-right">Internal (40)</th>
                  <th className="py-3 px-4 text-right">External (60)</th>
                  <th className="py-3 px-4 text-right">Total (100)</th>
                  <th className="py-3 px-4 text-right">Grade</th>
                  <th className="py-3 px-6 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredMarks.map((mk) => {
                  const student = state.students.find((s) => s.id === mk.studentId);
                  const grade = computeGrade(mk.internalMarks, mk.externalMarks);
                  return (
                    <tr key={mk.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {student?.name ?? 'Unknown Student'}
                        </p>
                        <p className="text-xs font-mono text-slate-500">
                          {student?.rollNumber} · {mk.department}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900 dark:text-white">{mk.subjectName}</p>
                        <p className="text-xs font-mono text-slate-500">
                          {mk.subjectCode} · Sem {mk.semester}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {mk.internalMarks}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {mk.externalMarks}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {grade.total}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        <span
                          className={
                            grade.passed
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-red-600 dark:text-red-400'
                          }
                        >
                          {grade.letter}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => openMarkEditor(mk)}
                          aria-label={`Edit marks for ${mk.subjectCode}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/50"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'results' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6">Student</th>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Department & Sem</th>
                  <th className="py-3 px-4 text-right">Evaluated Subjects</th>
                  <th className="py-3 px-4 text-right">Semester SGPA</th>
                  <th className="py-3 px-4 text-right">Overall CGPA</th>
                  <th className="py-3 px-6 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {semesterResults.map(({ student, subjectsCount, sgpa, standing }) => (
                  <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-white">
                      {student.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {student.rollNumber}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {student.department} · Sem {student.semester}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {subjectsCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                      {sgpa.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {student.gpa.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-6 text-right text-xs font-semibold">
                      <span
                        className={
                          standing === 'Pass'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                        }
                      >
                        {standing}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Exam Schedule Modal */}
      <Modal
        open={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        title="Schedule Examination"
        maxWidth="lg"
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                required
                value={examForm.code}
                onChange={(e) => setExamForm((p) => ({ ...p, code: e.target.value }))}
                placeholder="e.g. CS405"
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subject Name *
              </label>
              <input
                type="text"
                required
                value={examForm.subject}
                onChange={(e) => setExamForm((p) => ({ ...p, subject: e.target.value }))}
                placeholder="Cloud Architecture"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={examForm.department}
                onChange={(e) =>
                  setExamForm((p) => ({ ...p, department: e.target.value as DepartmentCode }))
                }
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                {(['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'] as DepartmentCode[]).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Assessment Type
              </label>
              <select
                value={examForm.examType}
                onChange={(e) =>
                  setExamForm((p) => ({
                    ...p,
                    examType: e.target.value as ExamSchedule['examType']
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="End Semester">End Semester</option>
                <option value="Mid-Term Internal">Mid-Term Internal</option>
                <option value="Practical Lab">Practical Lab</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Exam Date
              </label>
              <input
                type="date"
                value={examForm.date}
                onChange={(e) => setExamForm((p) => ({ ...p, date: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Time Slot
              </label>
              <input
                type="text"
                value={examForm.timeSlot}
                onChange={(e) => setExamForm((p) => ({ ...p, timeSlot: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Semester
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={examForm.semester}
                onChange={(e) => setExamForm((p) => ({ ...p, semester: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Venue / Hall
              </label>
              <input
                type="text"
                value={examForm.venue}
                onChange={(e) => setExamForm((p) => ({ ...p, venue: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setExamModalOpen(false)}
              className="px-4 py-2 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
            >
              Save Schedule
            </button>
          </div>
        </form>
      </Modal>

      {/* Mark Entry Modal */}
      <Modal
        open={markModalOpen}
        onClose={() => setMarkModalOpen(false)}
        title={editingMarkId ? 'Edit Subject Marks' : 'Enter Student Marks'}
        subtitle="Internal assessment (max 40) + End-semester exam (max 60)"
        maxWidth="md"
      >
        <form onSubmit={handleMarkSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Student
            </label>
            <select
              value={markForm.studentId}
              onChange={(e) => setMarkForm((p) => ({ ...p, studentId: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.rollNumber} — {s.name} ({s.department})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                required
                value={markForm.subjectCode}
                onChange={(e) => setMarkForm((p) => ({ ...p, subjectCode: e.target.value }))}
                placeholder="CS301"
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Semester
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={markForm.semester}
                onChange={(e) => setMarkForm((p) => ({ ...p, semester: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Subject Name *
            </label>
            <input
              type="text"
              required
              value={markForm.subjectName}
              onChange={(e) => setMarkForm((p) => ({ ...p, subjectName: e.target.value }))}
              placeholder="Distributed Systems"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Internal (/40)
              </label>
              <input
                type="number"
                min={0}
                max={40}
                value={markForm.internalMarks}
                onChange={(e) =>
                  setMarkForm((p) => ({ ...p, internalMarks: Number(e.target.value) }))
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                External (/60)
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={markForm.externalMarks}
                onChange={(e) =>
                  setMarkForm((p) => ({ ...p, externalMarks: Number(e.target.value) }))
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Credits
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={markForm.credits}
                onChange={(e) => setMarkForm((p) => ({ ...p, credits: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">Computed Grade Preview</span>
            <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
              {markForm.internalMarks + markForm.externalMarks}/100 ·{' '}
              {computeGrade(markForm.internalMarks, markForm.externalMarks).letter}
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setMarkModalOpen(false)}
              className="px-4 py-2 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl"
            >
              Save Marks
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
