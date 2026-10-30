import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, ExternalLink, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const mockNotifications = [
  { id: 1, title: 'HackNova 2026 registration confirmed!', time: '10m ago', unread: true },
  { id: 2, title: 'New Workshop added: Kubernetes Hands-On', time: '2h ago', unread: true },
  { id: 3, title: 'Venue updated for Algolympics Arena', time: '1d ago', unread: false }
];

const Topbar = ({ toggleSidebar, title = 'Student Dashboard' }) => {
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, unread: false })));
  };

  // Close notifications on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

      {/* Middle: Clean Search Bar (Hidden on Mobile) */}
      <div className="hidden md:flex items-center w-72 lg:w-96 relative mx-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
        <input
          type="text"
          placeholder="Search events, colleges, categories..."
          className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
      </div>

      {/* Right: Actions, Notifications, & Profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Switch to Landing View */}
        <Link
          to="/"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
        >
          <span>Landing View</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 sm:p-2.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all relative"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> Mark read
                  </button>
                )}
              </div>
              <div className="divide-y divide-slate-50 max-h-60 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-2.5 text-xs hover:bg-slate-50 transition-colors ${
                      n.unread ? 'bg-blue-50/40 font-semibold text-slate-800' : 'text-slate-600'
                    }`}
                  >
                    <p className="leading-snug">{n.title}</p>
                    <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Name */}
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
      </div>
    </header>
  );
};

export default Topbar;
