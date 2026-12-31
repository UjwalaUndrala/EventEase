
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Bell, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const SettingsPage = () => {
  const [notifications, setNotifications] = useState({
    email: true,
    inApp: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await api.get('/notifications/preferences');

        setNotifications(
          response.data.data.notificationPreferences
        );
      } catch (error) {
        console.error('Failed to load preferences:', error);
        toast.error('Could not load notification preferences.');
      } finally {
        setLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const handleChange = (name, value) => {
    setNotifications((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      await api.patch('/notifications/preferences', notifications);

      toast.success('Notification preferences saved!');
    } catch (error) {
      console.error('Failed to save preferences:', error);
      toast.error(
        error.response?.data?.message || 'Failed to save preferences.'
      );
    } finally {
      setSaving(false);
    }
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
              <h3 className="text-base font-bold text-slate-900">
                Notification Preferences
              </h3>
              <p className="text-xs text-slate-400">
                Choose how you receive event notifications
              </p>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              Loading preferences...
            </p>
          ) : (
            <div className="space-y-4">

              <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Email Notifications
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Receive new event announcements through your email.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => handleChange('email', e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    In-App Notifications
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Receive event alerts in your EventEase notification bell.
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={notifications.inApp}
                  onChange={(e) => handleChange('inApp', e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                />
              </label>

            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleSave}
              disabled={loading || saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white shadow-sm transition-all"
            >
              <Check className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
