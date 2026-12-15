import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  UserPlus
} from 'lucide-react';
import {
  AcademicYear,
  CampusState,
  DepartmentCode,
  Student,
  ToastMessage
} from '../../types/campus';
import { computeGrade, formatCurrency, generateId } from '../../utils/academic';
import { Avatar } from '../ui/Avatar';
import { ConfirmModal, Drawer, Modal } from '../ui/Modal';

interface StudentsModuleProps {
  state: CampusState;
  onAddStudent: (student: Student) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const DEPARTMENTS: Array<'All' | DepartmentCode> = ['All', 'CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];
const YEARS: Array<'All' | AcademicYear> = ['All', 1, 2, 3, 4];

const EMPTY_FORM = {
  rollNumber: '',
  name: '',
  email: '',
  phone: '',
  department: 'CSE' as DepartmentCode,
  year: 1 as AcademicYear,
  semester: 1,
  gpa: 8.5,
  attendanceRate: 90,
  totalFee: 6400,
  paidFee: 6400,
  guardianName: '',
  address: '',
  photoUrl: '',
  status: 'Active' as Student['status']
};

export const StudentsModule: React.FC<StudentsModuleProps> = ({
  state,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
  onToast
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<'All' | DepartmentCode>('All');
  const [yearFilter, setYearFilter] = useState<'All' | AcademicYear>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.students.filter((s) => {
      const matchesDept = deptFilter === 'All' || s.department === deptFilter;
      const matchesYear = yearFilter === 'All' || s.year === yearFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      return matchesDept && matchesYear && matchesQuery;
    });
  }, [state.students, search, deptFilter, yearFilter]);

  const openCreateModal = () => {
    setEditingStudent(null);
    setForm({
      ...EMPTY_FORM,
      rollNumber: `CSE26${String(state.students.length + 10).padStart(2, '0')}`
    });
    setFormOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setForm({
      rollNumber: student.rollNumber,
      name: student.name,
      email: student.email,
      phone: student.phone,
      department: student.department,
      year: student.year,
      semester: student.semester,
      gpa: student.gpa,
      attendanceRate: student.attendanceRate,
      totalFee: student.totalFee,
      paidFee: student.paidFee,
      guardianName: student.guardianName,
      address: student.address,
      photoUrl: student.photoUrl ?? '',
      status: student.status
    });
    setFormOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      onToast({
        type: 'error',
        title: 'Image too large',
        message: 'Please select a portrait smaller than 1.5 MB.'
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanRoll = form.rollNumber.trim().toUpperCase();
    const cleanEmail = form.email.trim();

    if (!cleanName || !cleanRoll || !cleanEmail) {
      onToast({
        type: 'error',
        title: 'Missing required fields',
        message: 'Name, Roll Number, and Email are required.'
      });
      return;
    }

    const duplicateRoll = state.students.some(
      (s) => s.rollNumber.toUpperCase() === cleanRoll && s.id !== editingStudent?.id
    );
    if (duplicateRoll) {
      onToast({
        type: 'error',
        title: 'Duplicate roll number',
        message: `Roll number ${cleanRoll} is already assigned to another student.`
      });
      return;
    }

    const totalFee = Math.max(0, Number(form.totalFee) || 0);
    const paidFee = Math.min(totalFee, Math.max(0, Number(form.paidFee) || 0));
    const feeStatus =
      paidFee >= totalFee ? 'Paid' : paidFee > 0 ? 'Partial' : 'Pending';

    const payload: Student = {
      id: editingStudent ? editingStudent.id : generateId('stu'),
      rollNumber: cleanRoll,
      name: cleanName,
      email: cleanEmail,
      phone: form.phone.trim() || '+1 (555) 000-0000',
      department: form.department,
      year: form.year,
      semester: Number(form.semester) || form.year * 2 - 1,
      gpa: Math.min(10, Math.max(0, Number(form.gpa) || 0)),
      attendanceRate: Math.min(100, Math.max(0, Number(form.attendanceRate) || 0)),
      totalFee,
      paidFee,
      feeStatus,
      photoUrl: form.photoUrl.trim() || undefined,
      guardianName: form.guardianName.trim() || 'Parent / Guardian',
      address: form.address.trim() || 'Campus Residence',
      enrollmentDate: editingStudent?.enrollmentDate ?? new Date().toISOString().slice(0, 10),
      status: form.status
    };

    if (editingStudent) {
      onUpdateStudent(payload);
      onToast({
        type: 'success',
        title: 'Student record updated',
        message: `${payload.name} (${payload.rollNumber}) saved.`
      });
    } else {
      onAddStudent(payload);
      onToast({
        type: 'success',
        title: 'Student enrolled',
        message: `${payload.name} added to ${payload.department} Year ${payload.year}.`
      });
    }
    setFormOpen(false);
  };

  const viewingMarks = useMemo(() => {
    if (!viewingStudent) return [];
    return state.marks.filter((m) => m.studentId === viewingStudent.id);
  }, [viewingStudent, state.marks]);

  const rowPad = state.settings.compactTables ? 'py-2.5' : 'py-3.5';

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, roll no, or email..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <select
            aria-label="Filter by department"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value as 'All' | DepartmentCode)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by year"
            value={yearFilter}
            onChange={(e) =>
              setYearFilter(e.target.value === 'All' ? 'All' : (Number(e.target.value) as AcademicYear))
            }
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr === 'All' ? 'All Years' : `Year ${yr}`}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Directory Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Showing <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">{filteredStudents.length}</span> of{' '}
            <span className="font-mono tabular-nums">{state.students.length}</span> enrolled students
          </p>
          {(search || deptFilter !== 'All' || yearFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDeptFilter('All');
                setYearFilter('All');
              }}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-6">Student</th>
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Department & Year</th>
                <th className="py-3 px-4 text-right">Attendance</th>
                <th className="py-3 px-4 text-right">CGPA</th>
                <th className="py-3 px-4">Fee Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {filteredStudents.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className={`${rowPad} px-6`}>
                    <div className="flex items-center gap-3">
                      <Avatar name={student.name} src={student.photoUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">
                          {student.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className={`${rowPad} px-4 font-mono tabular-nums text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap`}>
                    {student.rollNumber}
                  </td>
                  <td className={`${rowPad} px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap`}>
                    {student.department} · Year {student.year} (Sem {student.semester})
                  </td>
                  <td className={`${rowPad} px-4 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                    student.attendanceRate < state.settings.attendanceThreshold
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}>
                    {student.attendanceRate}%
                  </td>
                  <td className={`${rowPad} px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white`}>
                    {student.gpa.toFixed(2)}
                  </td>
                  <td className={`${rowPad} px-4 whitespace-nowrap`}>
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
                  <td className={`${rowPad} px-6 text-right whitespace-nowrap`}>
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingStudent(student)}
                        title="View student details"
                        aria-label={`View ${student.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(student)}
                        title="Edit student"
                        aria-label={`Edit ${student.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/50 transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingStudent(student)}
                        title="Delete student"
                        aria-label={`Delete ${student.name}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      No students match your current search or filters.
                    </p>
                    <button
                      type="button"
                      onClick={openCreateModal}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Enroll a new student</span>
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? 'Edit Student Record' : 'Enroll New Student'}
        subtitle="Complete academic, contact, and fee details below."
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <Avatar name={form.name || 'Student'} src={form.photoUrl} size="lg" />
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Profile Photo (Upload or URL)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200">
                  Upload Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {form.photoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, photoUrl: '' }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Aarav Sharma"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Roll Number *
              </label>
              <input
                type="text"
                required
                value={form.rollNumber}
                onChange={(e) => setForm((p) => ({ ...p, rollNumber: e.target.value.toUpperCase() }))}
                placeholder="e.g. CSE2601"
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                College Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="student@smartcampus.edu"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value as DepartmentCode }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {(['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'] as DepartmentCode[]).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Year
                </label>
                <select
                  value={form.year}
                  onChange={(e) => {
                    const yr = Number(e.target.value) as AcademicYear;
                    setForm((p) => ({ ...p, year: yr, semester: yr * 2 - 1 }));
                  }}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {[1, 2, 3, 4].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Semester
                </label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={form.semester}
                  onChange={(e) => setForm((p) => ({ ...p, semester: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                CGPA (0.0 – 10.0)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={10}
                value={form.gpa}
                onChange={(e) => setForm((p) => ({ ...p, gpa: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Attendance Rate (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.attendanceRate}
                onChange={(e) => setForm((p) => ({ ...p, attendanceRate: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Annual Fee ($)
              </label>
              <input
                type="number"
                min={0}
                value={form.totalFee}
                onChange={(e) => setForm((p) => ({ ...p, totalFee: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Fee Paid ($)
              </label>
              <input
                type="number"
                min={0}
                value={form.paidFee}
                onChange={(e) => setForm((p) => ({ ...p, paidFee: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Guardian Name
              </label>
              <input
                type="text"
                value={form.guardianName}
                onChange={(e) => setForm((p) => ({ ...p, guardianName: e.target.value }))}
                placeholder="Parent / Guardian full name"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Enrollment Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as Student['status'] }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="Residential address"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
            >
              {editingStudent ? 'Save Changes' : 'Enroll Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Student Details Drawer */}
      <Drawer
        open={Boolean(viewingStudent)}
        onClose={() => setViewingStudent(null)}
        title={viewingStudent?.name ?? 'Student Profile'}
        subtitle={
          viewingStudent
            ? `${viewingStudent.rollNumber} · ${viewingStudent.department} · Year ${viewingStudent.year}`
            : undefined
        }
      >
        {viewingStudent && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={viewingStudent.name} src={viewingStudent.photoUrl} size="xl" />
              <div className="min-w-0">
                <p className="text-lg font-display font-bold text-slate-900 dark:text-white">
                  {viewingStudent.name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {viewingStudent.email}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                  {viewingStudent.phone} · {viewingStudent.status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xl divide-x divide-slate-200 dark:divide-slate-800">
              <div className="p-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">CGPA</p>
                <p className="text-lg font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {viewingStudent.gpa.toFixed(2)}
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Attendance</p>
                <p className="text-lg font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {viewingStudent.attendanceRate}%
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">Fee Paid</p>
                <p className="text-lg font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {formatCurrency(viewingStudent.paidFee)}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-sm">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Academic & Contact Details
              </h3>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Department</span>
                <span className="font-medium text-slate-900 dark:text-white">{viewingStudent.department}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Year & Semester</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  Year {viewingStudent.year} · Semester {viewingStudent.semester}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Guardian</span>
                <span className="font-medium text-slate-900 dark:text-white">{viewingStudent.guardianName}</span>
              </div>
              <div className="flex justify-between py-1 gap-4">
                <span className="text-slate-500 dark:text-slate-400 shrink-0">Address</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {viewingStudent.address}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Fee Balance</span>
                <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                  {formatCurrency(Math.max(0, viewingStudent.totalFee - viewingStudent.paidFee))} ({viewingStudent.feeStatus})
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                Recorded Subject Marks
              </h3>
              {viewingMarks.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                  {viewingMarks.map((mk) => {
                    const grade = computeGrade(mk.internalMarks, mk.externalMarks);
                    return (
                      <div key={mk.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{mk.subjectName}</p>
                          <p className="font-mono text-slate-500 dark:text-slate-400">{mk.subjectCode}</p>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <span className="font-semibold text-slate-900 dark:text-white">{grade.total}/100</span>
                          <span className="ml-2 text-blue-600 dark:text-blue-400 font-bold">{grade.letter}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No semester marks recorded yet for this student.
                </p>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deletingStudent)}
        title="Delete Student Record"
        message={
          deletingStudent
            ? `Are you sure you want to remove ${deletingStudent.name} (${deletingStudent.rollNumber}) from the college directory? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        onCancel={() => setDeletingStudent(null)}
        onConfirm={() => {
          if (deletingStudent) {
            onDeleteStudent(deletingStudent.id);
            onToast({
              type: 'success',
              title: 'Student removed',
              message: `${deletingStudent.name} was deleted from the directory.`
            });
            setDeletingStudent(null);
          }
        }}
      />
    </div>
  );
};
