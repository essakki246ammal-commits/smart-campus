import React from 'react';
import { Menu, Moon, Sun, UserCheck } from 'lucide-react';
import { NavModuleId, PortalSettings } from '../../types/campus';

interface TopHeaderProps {
  activeModule: NavModuleId;
  settings: PortalSettings;
  onOpenMobileMenu: () => void;
  onToggleTheme: () => void;
  onSwitchModule: (id: NavModuleId) => void;
}

const MODULE_TITLES: Record<NavModuleId, { title: string; section: string }> = {
  dashboard: { title: 'Admin Dashboard', section: 'Institution Overview' },
  students: { title: 'Student Management', section: 'Core Directory' },
  faculty: { title: 'Faculty Management', section: 'Core Directory' },
  departments: { title: 'Department Management', section: 'Engineering Branches' },
  attendance: { title: 'Attendance Management', section: 'Daily Register & Reports' },
  fees: { title: 'Fees Management', section: 'Billing & Payment Ledger' },
  exams: { title: 'Exam & Results', section: 'Schedules & Assessments' },
  timetable: { title: 'Class Timetable', section: 'Weekly Schedule' },
  'student-portal': { title: 'Student Portal', section: 'Self-Service Workspace' },
  settings: { title: 'Portal Settings', section: 'Profile & Preferences' }
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeModule,
  settings,
  onOpenMobileMenu,
  onToggleTheme,
  onSwitchModule
}) => {
  const meta = MODULE_TITLES[activeModule];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="truncate">{settings.institutionName}</span>
            <span aria-hidden="true">/</span>
            <span className="hidden sm:inline whitespace-nowrap">{meta.section}</span>
          </div>
          <h1 className="text-base sm:text-lg font-display font-semibold text-slate-900 dark:text-white truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span className="hidden md:inline text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 pr-2 border-r border-slate-200 dark:border-slate-800">
          AY {settings.academicYear}
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={settings.themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {settings.themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {activeModule !== 'student-portal' ? (
          <button
            type="button"
            onClick={() => onSwitchModule('student-portal')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Student Portal</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onSwitchModule('dashboard')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Admin Console</span>
          </button>
        )}
      </div>
    </header>
  );
};
