import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Link } from 'react-router-dom';
import { Home, Users, CheckSquare, LogOut, ShieldCheck } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="p-8 space-y-6">
        {/* Header with logo and title */}
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </div>
        {/* Profile info */}
        <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
          <div>
            <p className="font-semibold">{user?.name || 'Admin'}</p>
            <p className="text-sm text-gray-600">Role: {user?.role || 'admin'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-1 text-red-600 hover:text-red-800"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
        {/* Navigation links */}
        <nav className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/admin/dashboard"
            className="flex items-center space-x-2 p-4 bg-indigo-100 rounded hover:bg-indigo-200"
          >
            <Home className="w-5 h-5" />
            <span>Overview</span>
          </Link>
          <Link
            to="/admin/dashboard/applications"
            className="flex items-center space-x-2 p-4 bg-green-100 rounded hover:bg-green-200"
          >
            <Users className="w-5 h-5" />
            <span>Organizer Applications</span>
          </Link>
          <Link
            to="/admin/dashboard/approvals"
            className="flex items-center space-x-2 p-4 bg-yellow-100 rounded hover:bg-yellow-200"
          >
            <CheckSquare className="w-5 h-5" />
            <span>Event Approvals</span>
          </Link>
        </nav>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
