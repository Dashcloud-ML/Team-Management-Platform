import { useAuthStore } from '@/store/authStore';

/** Log the store in as a seeded user without going through the UI. */
export function loginAs(id, role) {
  const token = btoa(JSON.stringify({ sub: id, role, exp: Date.now() + 3600_000 }));
  useAuthStore.setState({ token, user: { id, role, name: 'Test User' } });
}
