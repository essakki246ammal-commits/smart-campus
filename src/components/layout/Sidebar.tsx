import React from 'react';
import {
  Building2,
  CalendarClock,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Settings,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { NavModuleId, PortalSettings } from '../../types/campus';
import { Avatar } from '../ui/Avatar';

interface SidebarProps {
  activeModule: NavModuleId;
  onSelectModule: (id: NavModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  settings: PortalSettings;
}

interface NavItem {
  id: NavModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'Core' | 'Academics' | 'Portal';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Core' },
  { id: 'students', label: 'Students', icon: GraduationCap, group: 'Core' },
  { id: 'faculty', label: 'Faculty', icon: Users, group: 'Core' },
  { id: 'departments', label: 'Departments', icon: Building2, group: 'Core' },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck, group: 'Academics' },
  { id: 'fees', label: 'Fees & Billing', icon: CreditCard, group: 'Academics' },
  { id: 'exams', label: 'Exams & Results', icon: FileSpreadsheet, group: 'Academics' },
  { id: 'timetable', label: 'Timetable', icon: CalendarClock, group: 'Academics' },
  { id: 'student-portal', label: 'Student Portal', icon: UserCheck, group: 'Portal' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'Portal' }
];

const GROUPS: Array<NavItem['group']> = ['Core', 'Academics', 'Portal'];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  mobileOpen,
  onCloseMobile,
  settings
}) => {
  const isPurple = settings.accentTheme === 'purple-royal';

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Brand Lockup */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectModule('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <div
            className={`h-9 w-9 rounded-xl flex items-center justify-center text-white font-display font-bold text-base shadow-sm ${
              isPurple
                ? 'bg-gradient-to-br from-violet-600 to-blue-600'
                : 'bg-gradient-to-br from-blue-600 to-violet-600'
            }`}
          >
            SC
          </div>
          <div className="min-w-0">
            <span className="block font-display font-bold text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              SmartCampus
            </span>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Engineering Portal
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {GROUPS.map((group) => (
          <div key={group}>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
              {group}
            </p>
            <div className="space-y-1">
              {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                const activeClasses = isPurple
                  ? 'bg-violet-600/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 font-semibold'
                  : 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 font-semibold';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectModule(item.id);
                      onCloseMobile();
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? activeClasses
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active
                          ? isPurple
                            ? 'text-violet-600 dark:text-violet-400'
                            : 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Active Admin Profile Footer */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectModule('settings');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors text-left"
        >
          <Avatar name={settings.adminName} src={settings.adminPhotoUrl} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {settings.adminName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {settings.adminRole}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{navContent}</aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex bg-slate-950/50 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        >
          <aside className="w-68 max-w-[82vw] h-full" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
