import React, { useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Compass, 
  Bookmark, 
  Ticket, 
  CalendarDays, 
  User, 
  Settings, 
  LogOut, 
  X,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Explore Events', path: '/dashboard/explore', icon: Compass },
  { name: 'Saved Events', path: '/dashboard/saved', icon: Bookmark },
  { name: 'My Registrations', path: '/dashboard/registrations', icon: Ticket },
  { name: 'Calendar', path: '/dashboard/calendar', icon: CalendarDays },
  { name: 'My Profile', path: '/dashboard/profile', icon: User },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  // Close drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Slide-in Mobile Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-950/75 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Slide-in Navigation Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col justify-between bg-[#0d172e] text-slate-300 w-64 max-w-[80vw] transition-transform duration-300 ease-in-out border-r border-slate-800/80 shadow-2xl lg:shadow-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Sidebar Navigation"
      >
        {/* Top Logo & App Header */}
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 flex items-center justify-between px-5 sm:px-6 border-b border-slate-800/60 bg-[#0a1224] shrink-0">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/30 shrink-0">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
                  EventEase
                </span>
                <span className="block text-[10px] uppercase font-bold tracking-widest text-blue-400">
                  Campus Platform
                </span>
              </div>
            </Link>

            {/* Mobile Close Button with comfortable touch target */}
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
              aria-label="Close navigation drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links with smooth scroll for mobile */}
          <nav className="p-3 sm:p-4 space-y-1 overflow-y-auto flex-1 overscroll-contain">
            <div className="px-3 py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Student Menu
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-3 sm:py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-[0.98] ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile Card & Logout */}
        <div className="p-3 sm:p-4 border-t border-slate-800/80 bg-[#091122] shrink-0">
          {user && (
            <Link
              to="/dashboard/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/70 mb-2.5 border border-slate-700/40 transition-colors"
            >
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/30 shrink-0"
              />
              <div className="overflow-hidden min-w-0">
                <p className="text-xs font-bold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-blue-400 font-medium truncate">{user.college || 'Student'}</p>
              </div>
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
