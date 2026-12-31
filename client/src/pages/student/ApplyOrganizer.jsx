import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ApplyOrganizer = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    organizationName: '',
    designation: '',
    proofDocumentUrl: ''
  });
  const [status, setStatus] = useState(null); // pending | approved | rejected | null
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Load current application status (if any)
  useEffect(() => {
    const fetchStatus = async () => {
      if (!isAuthenticated) return;
      try {
        const res = await api.get('/organizers/status');
        const { application, role } = res.data?.data || {};
        if (application?.status) {
          setStatus(application.status);
        }
      } catch (err) {
        // 403 or 404 means no application yet – keep status null
      } finally {
        setLoading(false);
      }
    };
    fetchStatus();
  }, [isAuthenticated]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    if (!form.organizationName || !form.designation) {
      toast.error('Organization name and designation are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/organizers/apply', form);
      toast.success('Application submitted – awaiting admin approval.');
      setStatus('pending');
    } catch (err) {
      const msg = err.response?.data?.message || 'Submission failed.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-600">
        <Loader2 className="animate-spin w-5 h-5" /> Loading status…
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h2 className="text-2xl font-bold mb-4">Apply to Become an Organizer</h2>

      {status === 'approved' && (
        <div className="flex items-center gap-2 text-green-600 mb-4">
          <CheckCircle className="w-5 h-5" />
          Your organizer account has been approved. Access the organizer dashboard.
        </div>
      )}
      {status === 'rejected' && (
        <div className="flex items-center gap-2 text-red-600 mb-4">
          <XCircle className="w-5 h-5" />
          Your application was rejected. Contact support if needed.
        </div>
      )}
      {status === 'pending' && (
        <div className="flex items-center gap-2 text-blue-600 mb-4">
          <Loader2 className="animate-spin w-5 h-5" />
          Your application is pending review by an administrator.
        </div>
      )}

      {(status === null || status === 'rejected') && (
        <form onSubmit={submitApplication} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Organization / Club Name *
            </label>
            <input
              type="text"
              name="organizationName"
              required
              value={form.organizationName}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Student Developers Society"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Designation *
            </label>
            <input
              type="text"
              name="designation"
              required
              value={form.designation}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. President"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Proof Document URL (optional)
            </label>
            <input
              type="url"
              name="proofDocumentUrl"
              value={form.proofDocumentUrl}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              placeholder="https://…"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg transition"
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin w-4 h-4" /> Submitting…
              </>
            ) : (
              'Submit Application'
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default ApplyOrganizer;
