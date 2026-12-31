
import React, { useEffect } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard, Compass, Bookmark, Ticket,
  CalendarDays, User, Settings, LogOut, X,
  Calendar, Users, CheckSquare
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const studentItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Explore Events', path: '/dashboard/explore', icon: Compass },
  { name: 'Saved Events', path: '/dashboard/saved', icon: Bookmark },
  { name: 'My Registrations', path: '/dashboard/registrations', icon: Ticket },
  { name: 'Calendar', path: '/dashboard/calendar', icon: CalendarDays },
  { name: 'My Profile', path: '/dashboard/profile', icon: User },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings }
];

const adminItems = [
  { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Organizer Applications', path: '/admin/dashboard/applications', icon: Users },
  { name: 'Event Approvals', path: '/admin/dashboard/approvals', icon: CheckSquare },
  { name: 'Manage Users', path: '/admin/dashboard/users', icon: User }
];

const organizerItems = [
  { name: 'Dashboard', path: '/organizer/dashboard', icon: LayoutDashboard }
];

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const role = user?.role || 'student';

  const navItems =
    role === 'admin'
      ? adminItems
      : role === 'organizer'
      ? organizerItems
      : studentItems;

  const profilePath =
    role === 'admin' ? '/admin/dashboard' :
    role === 'organizer' ? '/organizer/dashboard' :
    '/dashboard/profile';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setIsOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-slate-950/75 z-40 lg:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      />

      <aside className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col justify-between bg-[#0d172e] text-slate-300 w-64 transition-transform duration-300 border-r border-slate-800 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="flex flex-col min-h-0 flex-1">
          <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800 bg-[#0a1224]">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-lg font-black text-white">EventEase</span>
                <span className="block text-[10px] uppercase font-bold tracking-widest text-blue-400">
                  Campus Platform
                </span>
              </div>
            </Link>
            <button onClick={() => setIsOpen(false)} className="lg:hidden p-2">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-4 space-y-2 overflow-y-auto flex-1">
            <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              {role === 'admin' ? 'Admin Menu' :
               role === 'organizer' ? 'Organizer Menu' : 'Student Menu'}
            </div>

            {navItems.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.path}
          to={item.path}
          end={
              item.path === '/dashboard' ||
              item.path === '/admin/dashboard' ||
              item.path === '/organizer/dashboard'
            }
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

        <div className="p-4 border-t border-slate-800 bg-[#091122]">
          {user && (
            <Link to={profilePath} className="flex items-center gap-3 p-2 mb-3 rounded-xl bg-slate-800/50">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={user.name || 'User'}
                className="w-9 h-9 rounded-full object-cover"
              />
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white truncate">{user.name}</p>
                <p className="text-[10px] text-blue-400 capitalize">{role}</p>
              </div>
            </Link>
          )}

          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-3 text-sm font-semibold text-rose-400 hover:bg-rose-500/10 rounded-xl">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
