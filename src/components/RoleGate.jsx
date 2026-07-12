import { useUser } from '@/store/authStore';

/**
 * ROLE GATE — hides pieces of UI (buttons, menu items) by role.
 * ProtectedRoute guards PAGES; RoleGate guards ELEMENTS.
 *
 *   <RoleGate allow={[ROLES.ADMIN]}>
 *     <button>Delete Organization</button>
 *   </RoleGate>
 */
export default function RoleGate({ allow, children, fallback = null }) {
  const user = useUser();
  return allow.includes(user?.role) ? children : fallback;
}
