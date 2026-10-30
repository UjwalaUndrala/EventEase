import React, { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { User, Mail, Building, Phone, ShieldCheck, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const StudentProfilePage = () => {
  const { user, refreshUser, loginAsDemoStudent } = useAuth();
  const [applying, setApplying] = useState(false);
  const [formData, setFormData] = useState({
    organizationName: '',
    designation: '',
    proofDocumentUrl: ''
  });

  const appStatus = user?.organizerApplication?.status || 'none';

  const handleApply = async (e) => {
    e.preventDefault();
    if (!formData.organizationName || !formData.designation) {
      toast.error('Please fill in club/organization name and designation.');
      return;
    }

    setApplying(true);
    try {
      const res = await api.post('/organizers/apply', formData);
      toast.success(res.data.message || 'Application submitted for admin review!');
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <DashboardLayout title="My Profile & Credentials">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80'}
              alt={user?.name || 'Student'}
              className="w-20 h-20 rounded-2xl object-cover ring-4 ring-blue-500/20 shadow-md"
            />
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-slate-900">{user?.name || 'Student User'}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 capitalize border border-blue-200">
                  {user?.role || 'Student'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                {user?.college || 'Registered College'}
              </p>
              {user?.department && (
                <p className="text-xs text-slate-400 mt-0.5">{user.department}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <Mail className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Email</span>
                <span className="font-semibold text-slate-800">{user?.email || 'student@eventease.com'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <Phone className="w-4 h-4 text-slate-400" />
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Contact Phone</span>
                <span className="font-semibold text-slate-800">{user?.phone || 'Not provided'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Organizer Verification Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Organizer Verification Status</h3>
                <p className="text-xs text-slate-400">Apply to publish and host campus events on EventEase</p>
              </div>
            </div>

            <span
              className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                appStatus === 'approved'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : appStatus === 'pending'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {appStatus}
            </span>
          </div>

          {appStatus === 'approved' ? (
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">You are a Verified Event Organizer!</p>
                <p className="text-emerald-700 mt-0.5">
                  You have full privileges to create, publish, and manage college events and attendee rosters.
                </p>
              </div>
            </div>
          ) : appStatus === 'pending' ? (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-bold">Application Under Review</p>
                <p className="text-amber-700 mt-0.5">
                  Your credentials and institutional role are being reviewed by platform administrators. You will be notified once approved.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4 mt-4">
              <p className="text-xs text-slate-500">
                Are you a college faculty coordinator, department lead, or registered student club executive? Submit your application below to obtain event publishing rights.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Organization / Student Club Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ACM Student Chapter, Robotics Club"
                    value={formData.organizationName}
                    onChange={(e) => setFormData({ ...formData, organizationName: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Institutional Designation *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lead Coordinator, Secretary"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Proof / Authorization Document URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://yourcollege.edu/credentials/id.pdf"
                  value={formData.proofDocumentUrl}
                  onChange={(e) => setFormData({ ...formData, proofDocumentUrl: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={applying}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50"
              >
                {applying ? 'Submitting Application...' : 'Submit Verification Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfilePage;
