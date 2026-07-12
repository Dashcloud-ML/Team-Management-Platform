import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, Users, Building2, LogOut, BarChart3, Settings } from 'lucide-react';
import { useAuthStore, useUser } from '@/store/authStore';
import { ROLES, ROLE_LABELS } from '@/utils/roles';
import RoleGate from '@/components/RoleGate';
import NotificationBell from '@/components/NotificationBell';
import GlobalSearch from '@/components/GlobalSearch';
import Avatar from '@/components/Avatar';

/**
 * APP SHELL — sidebar + TOPBAR (new in Phase 3: notification bell and
 * avatar linking to the profile page) around every protected page.
 */
const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
  }`;

export default function AppLayout() {
  const user = useUser();
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="flex w-60 flex-col border-r border-slate-200 bg-white p-4">
        <div className="mb-8 px-2 text-xl font-bold text-slate-800">TaskFlow</div>
        <nav className="flex flex-1 flex-col gap-1">
          <NavLink to="/" end className={linkClass}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/projects" className={linkClass}>
            <FolderKanban size={18} /> Projects
          </NavLink>
          <NavLink to="/teams" className={linkClass}>
            <Users size={18} /> Teams
          </NavLink>
          <NavLink to="/reports" className={linkClass}>
            <BarChart3 size={18} /> Reports
          </NavLink>
          <RoleGate allow={[ROLES.ADMIN]}>
            <NavLink to="/organization" className={linkClass}>
              <Building2 size={18} /> Organization
            </NavLink>
          </RoleGate>
          <NavLink to="/settings" className={linkClass}>
            <Settings size={18} /> Settings
          </NavLink>
        </nav>

        <div className="border-t border-slate-200 pt-4">
          <p className="px-2 text-sm font-semibold text-slate-800">{user?.name}</p>
          <p className="px-2 text-xs text-slate-500">{ROLE_LABELS[user?.role]}</p>
          <button
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      {/* Topbar + page content */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-3">
          <GlobalSearch />
          <div className="flex items-center gap-3">
          <NotificationBell />
          <Link to="/profile" title="My profile">
            <Avatar user={user} size="sm" />
          </Link>
          </div>
        </header>
        <main className="flex-1 p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
