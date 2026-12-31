import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Search, UserCheck, UserX } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');

  
const fetchUsers = async () => {
  try {
    setLoading(true);
    setError(null);

    const response = await api.get('/admin/users');

    const payload = response.data?.data ?? response.data;
    const userList = payload.users ?? [];

    setUsers(userList);
    setFiltered(userList);
  } catch (err) {
    setError(err.response?.data?.message || err.message);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchUsers();
  }, []);

  // Apply search / role filter whenever inputs change
  useEffect(() => {
    let result = [...users];
    if (role !== 'all') {
      result = result.filter((u) => u.role === role);
    }
    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter(
        (u) =>
          (u.name && u.name.toLowerCase().includes(term)) ||
          (u.email && u.email.toLowerCase().includes(term))
      );
    }
    setFiltered(result);
  }, [search, role, users]);

  if (loading) {
    return (
      <DashboardLayout title="Manage Users">
        <p>Loading users…</p>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Manage Users">
        <p className="text-red-600">{error}</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Manage Users">
      <div className="space-y-4">
        {/* Summary */}
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold">Total Users: {users.length}</p>
          <div className="flex space-x-2 items-center">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="rounded border-gray-300 text-sm p-1"
            >
              <option value="all">All Roles</option>
              <option value="student">Student</option>
              <option value="organizer">Organizer</option>
              <option value="admin">Admin</option>
            </select>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-2 py-1 border rounded text-sm w-64"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <p className="text-gray-500">No users match the criteria.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded shadow">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Name</th>
                  <th className="p-2 text-left">Email</th>
                  <th className="p-2 text-left">College</th>
                  <th className="p-2 text-left">Role</th>
                  <th className="p-2 text-left">Registered</th>
                  <th className="p-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id} className="border-t">
                    <td className="p-2">{u.name}</td>
                    <td className="p-2">{u.email}</td>
                    <td className="p-2">{u.college}</td>
                    <td className="p-2 capitalize">{u.role}</td>
                    <td className="p-2">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-2 flex justify-center space-x-2">
                      <button
                        onClick={() => {
                          toast.success(`Details for ${u.name}`);
                        }}
                        className="flex items-center space-x-1 text-blue-600 hover:text-blue-800"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ManageUsersPage;
