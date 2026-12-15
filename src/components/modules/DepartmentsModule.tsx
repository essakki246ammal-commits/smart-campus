import React, { useState } from 'react';
import { Building2, Edit3, Eye, FlaskConical, GraduationCap, Users } from 'lucide-react';
import { CampusState, Department, ToastMessage } from '../../types/campus';
import { Avatar } from '../ui/Avatar';
import { Drawer, Modal } from '../ui/Modal';

interface DepartmentsModuleProps {
  state: CampusState;
  onUpdateDepartment: (dept: Department) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const DepartmentsModule: React.FC<DepartmentsModuleProps> = ({
  state,
  onUpdateDepartment,
  onToast
}) => {
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [viewingDept, setViewingDept] = useState<Department | null>(null);

  const [form, setForm] = useState({
    hodName: '',
    building: '',
    intakeCapacity: 120,
    labCount: 6,
    accreditation: '',
    description: ''
  });

  const openEdit = (dept: Department) => {
    setEditingDept(dept);
    setForm({
      hodName: dept.hodName,
      building: dept.building,
      intakeCapacity: dept.intakeCapacity,
      labCount: dept.labCount,
      accreditation: dept.accreditation,
      description: dept.description
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept) return;
    onUpdateDepartment({
      ...editingDept,
      hodName: form.hodName.trim() || editingDept.hodName,
      building: form.building.trim() || editingDept.building,
      intakeCapacity: Math.max(30, Number(form.intakeCapacity) || 60),
      labCount: Math.max(1, Number(form.labCount) || 1),
      accreditation: form.accreditation.trim() || editingDept.accreditation,
      description: form.description.trim() || editingDept.description
    });
    onToast({
      type: 'success',
      title: 'Department updated',
      message: `${editingDept.name} configuration saved.`
    });
    setEditingDept(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {state.departments.map((dept) => {
          const students = state.students.filter((s) => s.department === dept.id);
          const faculty = state.faculty.filter((f) => f.department === dept.id);
          const avgAttendance =
            students.length > 0
              ? Math.round(students.reduce((a, s) => a + s.attendanceRate, 0) / students.length)
              : 0;

          return (
            <article
              key={dept.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {dept.shortName} · Est. {dept.establishedYear} · {dept.accreditation}
                    </p>
                    <h2 className="mt-1 text-lg font-display font-bold text-slate-900 dark:text-white">
                      {dept.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEdit(dept)}
                    aria-label={`Edit ${dept.name}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {dept.description}
                </p>

                <div className="mt-5 grid grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xl divide-x divide-slate-200 dark:divide-slate-800">
                  <div className="p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
                      <span>Students</span>
                    </p>
                    <p className="mt-1 text-lg font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {students.length}
                      <span className="text-xs font-normal text-slate-400">/{dept.intakeCapacity}</span>
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-violet-600" />
                      <span>Faculty</span>
                    </p>
                    <p className="mt-1 text-lg font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {faculty.length}
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <FlaskConical className="h-3.5 w-3.5 text-blue-600" />
                      <span>Labs</span>
                    </p>
                    <p className="mt-1 text-lg font-display font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {dept.labCount}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-white">HOD:</span> {dept.hodName} ·{' '}
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3 w-3 text-slate-400" />
                    {dept.building}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Avg Att: <strong className="text-slate-900 dark:text-white">{avgAttendance}%</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewingDept(dept)}
                    className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Roster</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Edit Department Modal */}
      <Modal
        open={Boolean(editingDept)}
        onClose={() => setEditingDept(null)}
        title={`Edit ${editingDept?.shortName ?? ''} Department`}
        subtitle={editingDept?.name}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Head of Department (HOD)
              </label>
              <input
                type="text"
                value={form.hodName}
                onChange={(e) => setForm((p) => ({ ...p, hodName: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Building / Block
              </label>
              <input
                type="text"
                value={form.building}
                onChange={(e) => setForm((p) => ({ ...p, building: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Annual Intake Capacity
              </label>
              <input
                type="number"
                min={30}
                value={form.intakeCapacity}
                onChange={(e) => setForm((p) => ({ ...p, intakeCapacity: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Laboratory Count
              </label>
              <input
                type="number"
                min={1}
                value={form.labCount}
                onChange={(e) => setForm((p) => ({ ...p, labCount: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Accreditation
            </label>
            <input
              type="text"
              value={form.accreditation}
              onChange={(e) => setForm((p) => ({ ...p, accreditation: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Department Overview
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setEditingDept(null)}
              className="px-4 py-2 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Department Roster Drawer */}
      <Drawer
        open={Boolean(viewingDept)}
        onClose={() => setViewingDept(null)}
        title={viewingDept?.name ?? 'Department'}
        subtitle={viewingDept ? `${viewingDept.building} · HOD: ${viewingDept.hodName}` : undefined}
      >
        {viewingDept && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                Allocated Faculty ({state.faculty.filter((f) => f.department === viewingDept.id).length})
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {state.faculty
                  .filter((f) => f.department === viewingDept.id)
                  .map((fac) => (
                    <div key={fac.id} className="p-3 flex items-center gap-3">
                      <Avatar name={fac.name} src={fac.photoUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {fac.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {fac.designation} · {fac.specialization}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                Enrolled Students ({state.students.filter((s) => s.department === viewingDept.id).length})
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {state.students
                  .filter((s) => s.department === viewingDept.id)
                  .map((stu) => (
                    <div key={stu.id} className="p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={stu.name} src={stu.photoUrl} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {stu.name}
                          </p>
                          <p className="text-xs font-mono text-slate-500">
                            {stu.rollNumber} · Year {stu.year}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                        {stu.gpa.toFixed(2)} GPA
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
