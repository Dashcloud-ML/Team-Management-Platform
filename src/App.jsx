import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import AuthLayout from '@/layouts/AuthLayout';
import AppLayout from '@/layouts/AppLayout';
import { ROLES } from '@/utils/roles';
import ForbiddenPage from '@/pages/ForbiddenPage';
import { useUiStore } from '@/store/uiStore';
import { applyTheme } from '@/utils/themes';

/**
 * ROUTE MAP for the whole application.
 *
 * lazy() + <Suspense> = CODE SPLITTING (a scored requirement):
 * each page becomes its own JS chunk, downloaded only when the user
 * first visits it, so the initial bundle stays small.
 */
const LoginPage = lazy(() => import('@/features/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/features/auth/ResetPasswordPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/DashboardPage'));
const ProjectsPage = lazy(() => import('@/features/projects/ProjectsPage'));
const ProjectDetailsPage = lazy(() => import('@/features/projects/ProjectDetailsPage'));
const OrganizationPage = lazy(() => import('@/features/organization/OrganizationPage'));
const KanbanBoardPage = lazy(() => import('@/features/kanban/KanbanBoardPage'));
const TeamsPage = lazy(() => import('@/features/teams/TeamsPage'));
const ProfilePage = lazy(() => import('@/features/profile/ProfilePage'));
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage'));
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));

const Loader = (
  <div className="flex min-h-screen items-center justify-center text-slate-400">Loading…</div>
);

export default function App() {
  // Re-apply the chosen theme on load and whenever it changes
  const theme = useUiStore((s) => s.theme);
  useEffect(() => applyTheme(theme), [theme]);

  return (
    <Suspense fallback={Loader}>
      <Routes>
        {/* ---------- Public auth pages ---------- */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* ---------- Protected app (any logged-in role) ---------- */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailsPage />} />
            <Route path="/projects/:id/board" element={<KanbanBoardPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* ---------- Admin-only section ---------- */}
            <Route element={<ProtectedRoute allow={[ROLES.ADMIN]} />}>
              <Route path="/organization" element={<OrganizationPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
