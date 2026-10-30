import React, { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Bell, Shield, KeyRound, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const SettingsPage = () => {
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    deadlineReminders: true,
    organizerAlerts: false
  });

  const handleSave = () => {
    toast.success('Preferences updated successfully!');
  };

  return (
    <DashboardLayout title="Settings & Preferences">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
              <p className="text-xs text-slate-400">Configure how and when you receive event alerts</p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
              <div>
                <p className="text-xs font-bold text-slate-800">Email Updates & Confirmations</p>
                <p className="text-[11px] text-slate-400">Receive e-tickets and venue directions in your student inbox</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.emailUpdates}
                onChange={(e) => setNotifications({ ...notifications, emailUpdates: e.target.checked })}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
              <div>
                <p className="text-xs font-bold text-slate-800">Registration Deadline Reminders</p>
                <p className="text-[11px] text-slate-400">Alerts 24 hours before saved events close registration</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.deadlineReminders}
                onChange={(e) => setNotifications({ ...notifications, deadlineReminders: e.target.checked })}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
              <div>
                <p className="text-xs font-bold text-slate-800">Organizer Newsletters</p>
                <p className="text-[11px] text-slate-400">Occasional announcements about hackathon sponsorships</p>
              </div>
              <input
                type="checkbox"
                checked={notifications.organizerAlerts}
                onChange={(e) => setNotifications({ ...notifications, organizerAlerts: e.target.checked })}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
            </label>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all"
            >
              <Check className="w-3.5 h-3.5" />
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
