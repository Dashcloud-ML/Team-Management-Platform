import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useIsAuthenticated, useUser } from '@/store/authStore';

/**
 * PROTECTED ROUTE — the gatekeeper.
 *
 * Used as a LAYOUT ROUTE: any route nested inside it renders through
 * <Outlet />, but only if the user is logged in (and, optionally,
 * has one of the allowed roles).
 *
 *   <Route element={<ProtectedRoute allow={[ROLES.ADMIN]} />}>
 *     <Route path="/organization" element={<OrgPage />} />
 *   </Route>
 *
 * Not logged in  -> redirect to /login (remembering where they wanted
 *                   to go, so we can send them back after login).
 * Wrong role     -> redirect to /403.
 */
export default function ProtectedRoute({ allow }) {
  const isAuthed = useIsAuthenticated();
  const user = useUser();
  const location = useLocation();

  if (!isAuthed) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allow && !allow.includes(user?.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
