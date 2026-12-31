
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Menu, Search, Bell, ExternalLink, Check, LogOut } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const getTimeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

  if (Number.isNaN(seconds) || seconds < 0) return 'Just now';
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return new Date(date).toLocaleDateString();
};

const Topbar = ({ toggleSidebar, title = 'Student Dashboard' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const notifRef = useRef(null);

  // Fetch notifications from MongoDB
  const fetchNotifications = useCallback(async () => {
    try {
      setLoadingNotifications(true);

      const response = await api.get('/notifications');

      const data = response.data.data;

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error(
        'Failed to fetch notifications:',
        error.response?.data || error.message
      );
    } finally {
      setLoadingNotifications(false);
    }
  }, []);

  // Fetch when component loads
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Refresh when dropdown opens
  useEffect(() => {
    if (showNotifications) {
      fetchNotifications();
    }
  }, [showNotifications, fetchNotifications]);

  // Mark all notifications as read
  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  };

  // Mark one notification as read
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(`/notifications/${notification._id}/read`);

        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notification._id
              ? { ...item, isRead: true }
              : item
          )
        );

        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      setShowNotifications(false);

      if (notification.link) {
        navigate(notification.link);
      }
    } catch (error) {
      console.error('Failed to update notification:', error);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-30 px-3.5 sm:px-6 flex items-center justify-between">

      {/* Left: Hamburger & Dynamic Title */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          onClick={toggleSidebar}
          className="p-2 sm:p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all shrink-0"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-lg font-black text-slate-900 leading-tight truncate max-w-[160px] sm:max-w-xs md:max-w-none">
            {title}
          </h1>

          <p className="text-[11px] text-slate-400 font-medium hidden sm:block truncate">
            Welcome back, {user?.name ? user.name.split(' ')[0] : 'Student'} • {user?.college || 'Campus Discovery'}
          </p>
        </div>
      </div>

      {/* Middle: Search */}
      <div className="hidden md:flex items-center w-72 lg:w-96 relative mx-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />

        <input
          type="text"
          placeholder="Search events, colleges, categories..."
          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">

        {/* Landing View */}
        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
        >
          <span>Landing View</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Real Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications((previous) => !previous)}
            className="p-2 sm:p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all relative"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />

            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">

              {/* Dropdown Header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">
                  Notifications
                </span>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" />
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification List */}
              <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">

                {loadingNotifications && notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-slate-400">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Bell className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-500">
                      No notifications yet
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      New event updates will appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full text-left px-4 py-3 text-xs hover:bg-slate-50 transition-colors ${
                        !n.isRead
                          ? 'bg-blue-50/40'
                          : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0" />
                        )}

                        <div className="min-w-0 flex-1">
                          <p className={`leading-snug ${
                            !n.isRead
                              ? 'font-bold text-slate-800'
                              : 'font-medium text-slate-600'
                          }`}>
                            {n.title}
                          </p>

                          {n.message && (
                            <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                              {n.message}
                            </p>
                          )}

                          <span className="text-[10px] text-slate-400 font-normal mt-1 block">
                            {getTimeAgo(n.createdAt)}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))
                )}

              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <Link
          to="/dashboard/profile"
          className="flex items-center gap-2 pl-2 border-l border-slate-200 hover:opacity-90 transition-opacity"
        >
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
            alt={user?.name || 'Student'}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover ring-2 ring-blue-500/20"
          />

          <div className="hidden lg:block text-left">
            <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
              {user?.name || 'Student User'}
            </p>

            <p className="text-[10px] text-slate-400 font-medium capitalize">
              {user?.role || 'Student'}
            </p>
          </div>
        </Link>

        {/* Logout */}
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="flex items-center gap-1 text-red-600 hover:text-red-800 px-2"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-sm">Logout</span>
        </button>

      </div>
    </header>
  );
};

export default Topbar;
