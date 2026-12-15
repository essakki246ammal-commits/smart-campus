import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Edit3,
  Eye,
  Mail,
  MapPin,
  Plus,
  Search,
  Trash2
} from 'lucide-react';
import { CampusState, DepartmentCode, Faculty, ToastMessage } from '../../types/campus';
import { generateId } from '../../utils/academic';
import { Avatar } from '../ui/Avatar';
import { ConfirmModal, Drawer, Modal } from '../ui/Modal';

interface FacultyModuleProps {
  state: CampusState;
  onAddFaculty: (member: Faculty) => void;
  onUpdateFaculty: (member: Faculty) => void;
  onDeleteFaculty: (facultyId: string) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const DEPARTMENTS: Array<'All' | DepartmentCode> = ['All', 'CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'];

const DESIGNATIONS: Faculty['designation'][] = [
  'Professor & HOD',
  'Professor',
  'Associate Professor',
  'Assistant Professor'
];

const EMPTY_FACULTY = {
  employeeId: '',
  name: '',
  email: '',
  phone: '',
  department: 'CSE' as DepartmentCode,
  designation: 'Associate Professor' as Faculty['designation'],
  specialization: '',
  qualification: 'Ph.D. Engineering',
  experienceYears: 5,
  officeRoom: '',
  subjectsText: '',
  photoUrl: '',
  status: 'Active' as Faculty['status']
};

export const FacultyModule: React.FC<FacultyModuleProps> = ({
  state,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
  onToast
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<'All' | DepartmentCode>('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Faculty | null>(null);
  const [form, setForm] = useState(EMPTY_FACULTY);
  const [viewingMember, setViewingMember] = useState<Faculty | null>(null);
  const [deletingMember, setDeletingMember] = useState<Faculty | null>(null);

  const filteredFaculty = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.faculty.filter((f) => {
      const matchesDept = deptFilter === 'All' || f.department === deptFilter;
      const matchesQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.employeeId.toLowerCase().includes(q) ||
        f.specialization.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [state.faculty, search, deptFilter]);

  const openCreateModal = () => {
    setEditingMember(null);
    setForm({
      ...EMPTY_FACULTY,
      employeeId: `FAC-CSE-${120 + state.faculty.length}`
    });
    setFormOpen(true);
  };

  const openEditModal = (member: Faculty) => {
    setEditingMember(member);
    setForm({
      employeeId: member.employeeId,
      name: member.name,
      email: member.email,
      phone: member.phone,
      department: member.department,
      designation: member.designation,
      specialization: member.specialization,
      qualification: member.qualification,
      experienceYears: member.experienceYears,
      officeRoom: member.officeRoom,
      subjectsText: member.subjects.join(', '),
      photoUrl: member.photoUrl ?? '',
      status: member.status
    });
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.employeeId.trim()) {
      onToast({
        type: 'error',
        title: 'Missing faculty details',
        message: 'Name, Employee ID, and Email are required.'
      });
      return;
    }

    const subjects = form.subjectsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Faculty = {
      id: editingMember ? editingMember.id : generateId('fac'),
      employeeId: form.employeeId.trim().toUpperCase(),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || '+1 (555) 100-0000',
      department: form.department,
      designation: form.designation,
      specialization: form.specialization.trim() || 'Engineering Systems',
      qualification: form.qualification.trim() || 'Ph.D.',
      experienceYears: Math.max(0, Number(form.experienceYears) || 0),
      officeRoom: form.officeRoom.trim() || 'Block A-101',
      subjects: subjects.length > 0 ? subjects : ['Core Departmental Elective'],
      photoUrl: form.photoUrl.trim() || undefined,
      joiningDate: editingMember?.joiningDate ?? new Date().toISOString().slice(0, 10),
      status: form.status
    };

    if (editingMember) {
      onUpdateFaculty(payload);
      onToast({
        type: 'success',
        title: 'Faculty profile updated',
        message: `${payload.name} (${payload.department}) saved.`
      });
    } else {
      onAddFaculty(payload);
      onToast({
        type: 'success',
        title: 'Faculty member added',
        message: `${payload.name} allocated to ${payload.department}.`
      });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty, ID, or specialization..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  deptFilter === dept
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Faculty</span>
        </button>
      </div>

      {/* Faculty Profile Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredFaculty.map((member) => (
          <article
            key={member.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar name={member.name} src={member.photoUrl} size="lg" />
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-blue-600 dark:text-blue-400 font-medium">
                      {member.department} · {member.employeeId}
                    </p>
                    <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white truncate mt-0.5">
                      {member.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {member.designation}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{member.specialization}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{member.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>
                    Office {member.officeRoom} · {member.experienceYears} yrs experience
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setViewingMember(member)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View Profile</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEditModal(member)}
                  aria-label={`Edit ${member.name}`}
                  className="p-2 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/50 transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingMember(member)}
                  aria-label={`Delete ${member.name}`}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}

        {filteredFaculty.length === 0 && (
          <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No faculty profiles match your filter.
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit Faculty Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMember ? 'Edit Faculty Profile' : 'Add Faculty Member'}
        subtitle="Configure department allocation, designation, and assigned courses."
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="e.g. Dr. Rajesh Kumar"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Employee ID *
              </label>
              <input
                type="text"
                required
                value={form.employeeId}
                onChange={(e) => setForm((p) => ({ ...p, employeeId: e.target.value.toUpperCase() }))}
                placeholder="FAC-CSE-120"
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="faculty@smartcampus.edu"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+1 (555) 100-2200"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department Allocation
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

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Designation
              </label>
              <select
                value={form.designation}
                onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value as Faculty['designation'] }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {DESIGNATIONS.map((des) => (
                  <option key={des} value={des}>
                    {des}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Qualification
              </label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm((p) => ({ ...p, qualification: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Experience (Yrs)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.experienceYears}
                  onChange={(e) => setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Office Room
                </label>
                <input
                  type="text"
                  value={form.officeRoom}
                  onChange={(e) => setForm((p) => ({ ...p, officeRoom: e.target.value }))}
                  placeholder="A-301"
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Specialization
            </label>
            <input
              type="text"
              value={form.specialization}
              onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
              placeholder="e.g. Distributed Systems & Cloud Computing"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Assigned Subjects (comma separated)
            </label>
            <input
              type="text"
              value={form.subjectsText}
              onChange={(e) => setForm((p) => ({ ...p, subjectsText: e.target.value }))}
              placeholder="CS301 Distributed Systems, CS405 Cloud Architecture"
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
              {editingMember ? 'Save Faculty' : 'Add Faculty'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Faculty Detail Drawer */}
      <Drawer
        open={Boolean(viewingMember)}
        onClose={() => setViewingMember(null)}
        title={viewingMember?.name ?? 'Faculty Profile'}
        subtitle={
          viewingMember
            ? `${viewingMember.designation} · ${viewingMember.department}`
            : undefined
        }
      >
        {viewingMember && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={viewingMember.name} src={viewingMember.photoUrl} size="xl" />
              <div>
                <p className="text-lg font-display font-bold text-slate-900 dark:text-white">
                  {viewingMember.name}
                </p>
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                  {viewingMember.designation}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                  {viewingMember.employeeId} · {viewingMember.status}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Department</span>
                <span className="font-medium text-slate-900 dark:text-white">{viewingMember.department}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Qualification</span>
                <span className="font-medium text-slate-900 dark:text-white">{viewingMember.qualification}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Specialization</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {viewingMember.specialization}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Experience</span>
                <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                  {viewingMember.experienceYears} years
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Office Room</span>
                <span className="font-medium text-slate-900 dark:text-white">{viewingMember.officeRoom}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Email</span>
                <span className="font-medium text-slate-900 dark:text-white">{viewingMember.email}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-slate-400">Phone</span>
                <span className="font-mono text-slate-900 dark:text-white">{viewingMember.phone}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                Allocated Courses
              </h3>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {viewingMember.subjects.map((sub) => (
                  <li key={sub} className="px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200">
                    {sub}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Drawer>

      {/* Delete Confirmation */}
      <ConfirmModal
        open={Boolean(deletingMember)}
        title="Remove Faculty Member"
        message={
          deletingMember
            ? `Remove ${deletingMember.name} (${deletingMember.employeeId}) from the faculty directory?`
            : ''
        }
        confirmLabel="Remove Faculty"
        onCancel={() => setDeletingMember(null)}
        onConfirm={() => {
          if (deletingMember) {
            onDeleteFaculty(deletingMember.id);
            onToast({
              type: 'success',
              title: 'Faculty removed',
              message: `${deletingMember.name} was removed from ${deletingMember.department}.`
            });
            setDeletingMember(null);
          }
        }}
      />
    </div>
  );
};
