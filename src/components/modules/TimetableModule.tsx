import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  AcademicYear,
  CampusState,
  DepartmentCode,
  TimetableSlot,
  ToastMessage
} from '../../types/campus';
import { generateId } from '../../utils/academic';
import { Modal } from '../ui/Modal';

interface TimetableModuleProps {
  state: CampusState;
  onUpsertSlot: (slot: TimetableSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

const DAYS: TimetableSlot['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIME_SLOTS: TimetableSlot['timeSlot'][] = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:15 - 12:15',
  '13:15 - 14:15',
  '14:15 - 15:15',
  '15:15 - 16:15'
];

export const TimetableModule: React.FC<TimetableModuleProps> = ({
  state,
  onUpsertSlot,
  onDeleteSlot,
  onToast
}) => {
  const [department, setDepartment] = useState<DepartmentCode>('CSE');
  const [year, setYear] = useState<AcademicYear>(3);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);

  const [form, setForm] = useState({
    day: 'Monday' as TimetableSlot['day'],
    timeSlot: '09:00 - 10:00' as TimetableSlot['timeSlot'],
    subjectCode: '',
    subjectName: '',
    facultyName: '',
    room: '',
    sessionType: 'Lecture' as TimetableSlot['sessionType']
  });

  const filteredSlots = useMemo(
    () => state.timetable.filter((t) => t.department === department && t.year === year),
    [state.timetable, department, year]
  );

  const deptFaculty = useMemo(
    () => state.faculty.filter((f) => f.department === department),
    [state.faculty, department]
  );

  const openSlotModal = (
    day: TimetableSlot['day'],
    timeSlot: TimetableSlot['timeSlot'],
    existing?: TimetableSlot
  ) => {
    if (existing) {
      setEditingSlotId(existing.id);
      setForm({
        day: existing.day,
        timeSlot: existing.timeSlot,
        subjectCode: existing.subjectCode,
        subjectName: existing.subjectName,
        facultyName: existing.facultyName,
        room: existing.room,
        sessionType: existing.sessionType
      });
    } else {
      setEditingSlotId(null);
      setForm({
        day,
        timeSlot,
        subjectCode: '',
        subjectName: '',
        facultyName: deptFaculty[0]?.name ?? state.faculty[0]?.name ?? 'Faculty Member',
        room: 'Room A-201',
        sessionType: 'Lecture'
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subjectCode.trim() || !form.subjectName.trim()) {
      onToast({
        type: 'error',
        title: 'Missing class details',
        message: 'Subject code and subject name are required.'
      });
      return;
    }

    onUpsertSlot({
      id: editingSlotId ?? generateId('tt'),
      department,
      year,
      day: form.day,
      timeSlot: form.timeSlot,
      subjectCode: form.subjectCode.trim().toUpperCase(),
      subjectName: form.subjectName.trim(),
      facultyName: form.facultyName.trim(),
      room: form.room.trim() || 'Room 101',
      sessionType: form.sessionType
    });

    onToast({
      type: 'success',
      title: 'Timetable updated',
      message: `${form.subjectCode.toUpperCase()} scheduled on ${form.day} (${form.timeSlot}).`
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {(['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil'] as DepartmentCode[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDepartment(d)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  department === d
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <select
            aria-label="Select academic year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) as AcademicYear)}
            className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>
                Year {y}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => openSlotModal('Monday', '09:00 - 10:00')}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add Class Slot</span>
        </button>
      </div>

      {/* Weekly Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4 w-36 bg-slate-50/70 dark:bg-slate-800/40">Time Slot</th>
                {DAYS.map((day) => (
                  <th key={day} className="py-3.5 px-4 border-l border-slate-200 dark:border-slate-800">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {TIME_SLOTS.map((timeSlot) => (
                <tr key={timeSlot}>
                  <td className="py-4 px-4 text-xs font-mono tabular-nums font-medium text-slate-600 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/20 align-top">
                    {timeSlot}
                  </td>
                  {DAYS.map((day) => {
                    const entry = filteredSlots.find(
                      (s) => s.day === day && s.timeSlot === timeSlot
                    );
                    return (
                      <td
                        key={day}
                        className="p-2.5 border-l border-slate-200 dark:border-slate-800 align-top h-24"
                      >
                        {entry ? (
                          <button
                            type="button"
                            onClick={() => openSlotModal(day, timeSlot, entry)}
                            className={`w-full h-full text-left p-2.5 rounded-xl border transition-colors ${
                              entry.sessionType === 'Lab'
                                ? 'bg-violet-50/80 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800/60 hover:border-violet-400'
                                : 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 hover:border-blue-400'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-mono font-bold text-blue-700 dark:text-blue-300">
                                {entry.subjectCode}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {entry.sessionType}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white mt-1 line-clamp-1">
                              {entry.subjectName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                              {entry.facultyName} · {entry.room}
                            </p>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openSlotModal(day, timeSlot)}
                            className="w-full h-full min-h-[74px] rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 hover:text-blue-600 hover:border-blue-300 dark:hover:border-blue-700 text-xs flex items-center justify-center transition-colors"
                          >
                            + Assign
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Class Slot Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSlotId ? 'Edit Timetable Slot' : 'Assign Timetable Slot'}
        subtitle={`${department} · Year ${year}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Day
              </label>
              <select
                value={form.day}
                onChange={(e) => setForm((p) => ({ ...p, day: e.target.value as TimetableSlot['day'] }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Time Slot
              </label>
              <select
                value={form.timeSlot}
                onChange={(e) =>
                  setForm((p) => ({ ...p, timeSlot: e.target.value as TimetableSlot['timeSlot'] }))
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                {TIME_SLOTS.map((ts) => (
                  <option key={ts} value={ts}>
                    {ts}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subject Code *
              </label>
              <input
                type="text"
                required
                value={form.subjectCode}
                onChange={(e) => setForm((p) => ({ ...p, subjectCode: e.target.value }))}
                placeholder="CS301"
                className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Session Type
              </label>
              <select
                value={form.sessionType}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    sessionType: e.target.value as TimetableSlot['sessionType']
                  }))
                }
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="Lecture">Lecture</option>
                <option value="Lab">Lab</option>
                <option value="Tutorial">Tutorial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Subject Name *
            </label>
            <input
              type="text"
              required
              value={form.subjectName}
              onChange={(e) => setForm((p) => ({ ...p, subjectName: e.target.value }))}
              placeholder="Distributed Systems"
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Faculty Instructor
              </label>
              <select
                value={form.facultyName}
                onChange={(e) => setForm((p) => ({ ...p, facultyName: e.target.value }))}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                {state.faculty.map((f) => (
                  <option key={f.id} value={f.name}>
                    {f.name} ({f.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Room / Lab
              </label>
              <input
                type="text"
                value={form.room}
                onChange={(e) => setForm((p) => ({ ...p, room: e.target.value }))}
                placeholder="Room A-201"
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            {editingSlotId ? (
              <button
                type="button"
                onClick={() => {
                  onDeleteSlot(editingSlotId);
                  onToast({
                    type: 'success',
                    title: 'Slot cleared',
                    message: 'Class removed from weekly timetable.'
                  });
                  setModalOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Slot</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
              >
                Save Class
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
