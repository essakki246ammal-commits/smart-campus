import { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { AttendanceModule } from './components/modules/AttendanceModule';
import { DashboardModule } from './components/modules/DashboardModule';
import { DepartmentsModule } from './components/modules/DepartmentsModule';
import { ExamsModule } from './components/modules/ExamsModule';
import { FacultyModule } from './components/modules/FacultyModule';
import { FeesModule } from './components/modules/FeesModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { StudentPortalModule } from './components/modules/StudentPortalModule';
import { StudentsModule } from './components/modules/StudentsModule';
import { TimetableModule } from './components/modules/TimetableModule';
import { ToastContainer } from './components/ui/ToastContainer';
import { campusRepository } from './services/campusStorage';
import {
  ActivityItem,
  AttendanceRecord,
  CampusState,
  Department,
  ExamSchedule,
  Faculty,
  FeePayment,
  FeeStatus,
  NavModuleId,
  PortalSettings,
  Student,
  StudentMark,
  TimetableSlot,
  ToastMessage
} from './types/campus';
import { formatCurrency, formatNowTimestamp, generateId } from './utils/academic';

export default function App() {
  const [state, setState] = useState<CampusState>(() => campusRepository.loadState());
  const [activeModule, setActiveModule] = useState<NavModuleId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist every state update to localStorage
  useEffect(() => {
    campusRepository.saveState(state);
  }, [state]);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.themeMode]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const prependActivity = (
    activities: ActivityItem[],
    title: string,
    detail: string,
    category: ActivityItem['category']
  ): ActivityItem[] => {
    return [
      {
        id: generateId('act'),
        title,
        detail,
        category,
        timestamp: formatNowTimestamp()
      },
      ...activities
    ].slice(0, 20);
  };

  // Student CRUD
  const handleAddStudent = (student: Student) => {
    setState((prev) => ({
      ...prev,
      students: [student, ...prev.students],
      activities: prependActivity(
        prev.activities,
        `New student enrolled — ${student.name}`,
        `Assigned ${student.rollNumber} in ${student.department} Year ${student.year}`,
        'Student'
      )
    }));
  };

  const handleUpdateStudent = (student: Student) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === student.id ? student : s)),
      activities: prependActivity(
        prev.activities,
        `Updated student record — ${student.name}`,
        `${student.rollNumber} · ${student.department} Year ${student.year}`,
        'Student'
      )
    }));
  };

  const handleDeleteStudent = (studentId: string) => {
    setState((prev) => {
      const target = prev.students.find((s) => s.id === studentId);
      return {
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
        loggedInStudentId: prev.loggedInStudentId === studentId ? null : prev.loggedInStudentId,
        activities: target
          ? prependActivity(
              prev.activities,
              `Removed student — ${target.name}`,
              `${target.rollNumber} removed from directory`,
              'Student'
            )
          : prev.activities
      };
    });
  };

  // Faculty CRUD
  const handleAddFaculty = (member: Faculty) => {
    setState((prev) => ({
      ...prev,
      faculty: [member, ...prev.faculty],
      activities: prependActivity(
        prev.activities,
        `Added faculty — ${member.name}`,
        `${member.designation} allocated to ${member.department}`,
        'Faculty'
      )
    }));
  };

  const handleUpdateFaculty = (member: Faculty) => {
    setState((prev) => ({
      ...prev,
      faculty: prev.faculty.map((f) => (f.id === member.id ? member : f)),
      activities: prependActivity(
        prev.activities,
        `Updated faculty profile — ${member.name}`,
        `${member.department} · ${member.designation}`,
        'Faculty'
      )
    }));
  };

  const handleDeleteFaculty = (facultyId: string) => {
    setState((prev) => {
      const target = prev.faculty.find((f) => f.id === facultyId);
      return {
        ...prev,
        faculty: prev.faculty.filter((f) => f.id !== facultyId),
        activities: target
          ? prependActivity(
              prev.activities,
              `Removed faculty — ${target.name}`,
              `${target.employeeId} removed from ${target.department}`,
              'Faculty'
            )
          : prev.activities
      };
    });
  };

  // Daily Attendance Save
  const handleSaveDailyAttendance = (
    newRecords: AttendanceRecord[],
    affectedStudentIds: string[]
  ) => {
    setState((prev) => {
      const keysToReplace = new Set(
        newRecords.map((r) => `${r.date}::${r.subject}::${r.studentId}`)
      );
      const retained = prev.attendance.filter(
        (r) => !keysToReplace.has(`${r.date}::${r.subject}::${r.studentId}`)
      );
      const mergedAttendance = [...newRecords, ...retained];

      const updatedStudents = prev.students.map((stu) => {
        if (!affectedStudentIds.includes(stu.id)) return stu;
        const latestRec = newRecords.find((r) => r.studentId === stu.id);
        if (!latestRec) return stu;
        const delta = latestRec.status === 'Present' ? 1 : latestRec.status === 'Late' ? 0 : -2;
        return {
          ...stu,
          attendanceRate: Math.min(100, Math.max(40, stu.attendanceRate + delta))
        };
      });

      const first = newRecords[0];
      return {
        ...prev,
        attendance: mergedAttendance,
        students: updatedStudents,
        activities: first
          ? prependActivity(
              prev.activities,
              `Attendance recorded — ${first.department}`,
              `${first.subject} (${first.date}) for ${newRecords.length} students`,
              'Attendance'
            )
          : prev.activities
      };
    });
  };

  // Fees Payment
  const handleRecordPayment = (payment: FeePayment) => {
    setState((prev) => {
      const updatedStudents = prev.students.map((stu) => {
        if (stu.id !== payment.studentId) return stu;
        const paidFee = Math.min(stu.totalFee, stu.paidFee + payment.amount);
        const feeStatus: FeeStatus =
          paidFee >= stu.totalFee ? 'Paid' : paidFee > 0 ? 'Partial' : 'Pending';
        return { ...stu, paidFee, feeStatus };
      });

      return {
        ...prev,
        students: updatedStudents,
        feePayments: [payment, ...prev.feePayments],
        activities: prependActivity(
          prev.activities,
          `Fee payment received — ${payment.studentName}`,
          `${formatCurrency(payment.amount)} via ${payment.method} (${payment.receiptNumber})`,
          'Fees'
        )
      };
    });
  };

  // Exams & Marks
  const handleAddExam = (exam: ExamSchedule) => {
    setState((prev) => ({
      ...prev,
      examSchedules: [exam, ...prev.examSchedules],
      activities: prependActivity(
        prev.activities,
        `Exam scheduled — ${exam.code}`,
        `${exam.subject} (${exam.department}) on ${exam.date}`,
        'Exams'
      )
    }));
  };

  const handleDeleteExam = (examId: string) => {
    setState((prev) => ({
      ...prev,
      examSchedules: prev.examSchedules.filter((ex) => ex.id !== examId)
    }));
  };

  const handleUpsertMark = (mark: StudentMark) => {
    setState((prev) => {
      const exists = prev.marks.some((m) => m.id === mark.id);
      const nextMarks = exists
        ? prev.marks.map((m) => (m.id === mark.id ? mark : m))
        : [mark, ...prev.marks];

      return {
        ...prev,
        marks: nextMarks,
        activities: prependActivity(
          prev.activities,
          `Marks updated — ${mark.subjectCode}`,
          `Internal ${mark.internalMarks}/40 · External ${mark.externalMarks}/60`,
          'Exams'
        )
      };
    });
  };

  // Timetable
  const handleUpsertSlot = (slot: TimetableSlot) => {
    setState((prev) => {
      const exists = prev.timetable.some((t) => t.id === slot.id);
      const next = exists
        ? prev.timetable.map((t) => (t.id === slot.id ? slot : t))
        : [...prev.timetable, slot];
      return { ...prev, timetable: next };
    });
  };

  const handleDeleteSlot = (slotId: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.id !== slotId)
    }));
  };

  // Departments
  const handleUpdateDepartment = (dept: Department) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.map((d) => (d.id === dept.id ? dept : d)),
      activities: prependActivity(
        prev.activities,
        `Department updated — ${dept.shortName}`,
        `HOD: ${dept.hodName} · ${dept.building}`,
        'System'
      )
    }));
  };

  // Settings & Student Auth
  const handleUpdateSettings = (settings: PortalSettings) => {
    setState((prev) => ({ ...prev, settings }));
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        themeMode: prev.settings.themeMode === 'dark' ? 'light' : 'dark'
      }
    }));
  };

  const handleLoginStudent = (studentId: string | null) => {
    setState((prev) => ({ ...prev, loggedInStudentId: studentId }));
  };

  const handleResetDemoData = () => {
    const fresh = campusRepository.resetState();
    setState(fresh);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        settings={state.settings}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          activeModule={activeModule}
          settings={state.settings}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleTheme={handleToggleTheme}
          onSwitchModule={setActiveModule}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {activeModule === 'dashboard' && (
            <DashboardModule state={state} onNavigate={setActiveModule} />
          )}
          {activeModule === 'students' && (
            <StudentsModule
              state={state}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onToast={pushToast}
            />
          )}
          {activeModule === 'faculty' && (
            <FacultyModule
              state={state}
              onAddFaculty={handleAddFaculty}
              onUpdateFaculty={handleUpdateFaculty}
              onDeleteFaculty={handleDeleteFaculty}
              onToast={pushToast}
            />
          )}
          {activeModule === 'attendance' && (
            <AttendanceModule
              state={state}
              onSaveDailyAttendance={handleSaveDailyAttendance}
              onToast={pushToast}
            />
          )}
          {activeModule === 'fees' && (
            <FeesModule
              state={state}
              onRecordPayment={handleRecordPayment}
              onToast={pushToast}
            />
          )}
          {activeModule === 'exams' && (
            <ExamsModule
              state={state}
              onAddExam={handleAddExam}
              onDeleteExam={handleDeleteExam}
              onUpsertMark={handleUpsertMark}
              onToast={pushToast}
            />
          )}
          {activeModule === 'timetable' && (
            <TimetableModule
              state={state}
              onUpsertSlot={handleUpsertSlot}
              onDeleteSlot={handleDeleteSlot}
              onToast={pushToast}
            />
          )}
          {activeModule === 'departments' && (
            <DepartmentsModule
              state={state}
              onUpdateDepartment={handleUpdateDepartment}
              onToast={pushToast}
            />
          )}
          {activeModule === 'student-portal' && (
            <StudentPortalModule
              state={state}
              onLoginStudent={handleLoginStudent}
              onRecordPayment={handleRecordPayment}
              onToast={pushToast}
            />
          )}
          {activeModule === 'settings' && (
            <SettingsModule
              state={state}
              onUpdateSettings={handleUpdateSettings}
              onResetDemoData={handleResetDemoData}
              onToast={pushToast}
            />
          )}
        </main>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
