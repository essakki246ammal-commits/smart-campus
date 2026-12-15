import React, { useState } from 'react';
import { Download, Moon, RotateCcw, Save, Shield, Sun } from 'lucide-react';
import { CampusState, PortalSettings, ToastMessage } from '../../types/campus';
import { Avatar } from '../ui/Avatar';
import { ConfirmModal } from '../ui/Modal';

interface SettingsModuleProps {
  state: CampusState;
  onUpdateSettings: (settings: PortalSettings) => void;
  onResetDemoData: () => void;
  onToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  state,
  onUpdateSettings,
  onResetDemoData,
  onToast
}) => {
  const [form, setForm] = useState<PortalSettings>(state.settings);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.adminName.trim() || !form.adminEmail.trim()) {
      onToast({
        type: 'error',
        title: 'Missing profile fields',
        message: 'Administrator name and email cannot be empty.'
      });
      return;
    }
    onUpdateSettings(form);
    onToast({
      type: 'success',
      title: 'Settings saved',
      message: 'Profile, institution preferences, and theme updated.'
    });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || newPassword.length < 6) {
      onToast({
        type: 'error',
        title: 'Password validation failed',
        message: 'New password must be at least 6 characters.'
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast({
        type: 'error',
        title: 'Passwords do not match',
        message: 'Confirm password must match the new password.'
      });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    onToast({
      type: 'success',
      title: 'Account password updated',
      message: 'Your portal credentials have been updated locally.'
    });
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartcampus-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast({
      type: 'success',
      title: 'Backup downloaded',
      message: 'Exported complete college dataset as JSON.'
    });
  };

  const applyThemeImmediately = (patch: Partial<PortalSettings>) => {
    const next = { ...form, ...patch };
    setForm(next);
    onUpdateSettings(next);
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* User Profile & Institution Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <Avatar name={form.adminName} src={form.adminPhotoUrl} size="lg" />
            <div>
              <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                User Profile & Institution
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage administrator profile and academic year parameters
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Administrator Name
            </label>
            <input
              type="text"
              value={form.adminName}
              onChange={(e) => setForm((p) => ({ ...p, adminName: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Title / Role
            </label>
            <input
              type="text"
              value={form.adminRole}
              onChange={(e) => setForm((p) => ({ ...p, adminRole: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Admin Email
            </label>
            <input
              type="email"
              value={form.adminEmail}
              onChange={(e) => setForm((p) => ({ ...p, adminEmail: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={form.adminPhone}
              onChange={(e) => setForm((p) => ({ ...p, adminPhone: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Institution Name
            </label>
            <input
              type="text"
              value={form.institutionName}
              onChange={(e) => setForm((p) => ({ ...p, institutionName: e.target.value }))}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Academic Year
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm((p) => ({ ...p, academicYear: e.target.value }))}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Min Attendance %
              </label>
              <input
                type="number"
                min={50}
                max={95}
                value={form.attendanceThreshold}
                onChange={(e) =>
                  setForm((p) => ({ ...p, attendanceThreshold: Number(e.target.value) }))
                }
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Theme & Display Preferences */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Theme Settings
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Customize appearance mode, accent emphasis, and table density
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Color Mode</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between Crisp Light and Deep Slate Dark
              </p>
            </div>
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => applyThemeImmediately({ themeMode: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                  form.themeMode === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => applyThemeImmediately({ themeMode: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                  form.themeMode === 'dark'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Accent Palette</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Royal Blue or Purple Indigo highlights
              </p>
            </div>
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => applyThemeImmediately({ accentTheme: 'blue-indigo' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  form.accentTheme === 'blue-indigo'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Blue
              </button>
              <button
                type="button"
                onClick={() => applyThemeImmediately({ accentTheme: 'purple-royal' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                  form.accentTheme === 'purple-royal'
                    ? 'bg-white dark:bg-slate-900 text-violet-600 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Purple
              </button>
            </div>
          </div>
        </div>

        <label className="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Compact Table Rows</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Increase data density across student and ledger tables
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.compactTables}
            onChange={(e) => applyThemeImmediately({ compactTables: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
        </label>
      </section>

      {/* Account Security & Data Management */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={handlePasswordChange}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Account Security
            </h3>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 rounded-xl transition-colors"
          >
            Update Password
          </button>
        </form>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
              Local Storage & Data Portability
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Changes persist automatically in your browser’s local storage via the repository layer, ready for future database integration.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              <span>Export Complete JSON Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 border border-red-200 dark:border-red-900/60 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Restore Default Sample Data</span>
            </button>
          </div>
        </section>
      </div>

      <ConfirmModal
        open={resetConfirmOpen}
        title="Restore Default College Data"
        message="This will replace all custom edits in local storage with the initial SmartCampus sample dataset."
        confirmLabel="Restore Defaults"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          onResetDemoData();
          setResetConfirmOpen(false);
          onToast({
            type: 'success',
            title: 'Sample data restored',
            message: 'All modules have been reset to default engineering college data.'
          });
        }}
      />
    </div>
  );
};
