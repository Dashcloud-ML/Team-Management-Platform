import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * GLOBAL AUTH STATE (Zustand).
 *
 * Why Zustand over Redux Toolkit here? Same job, ~90% less boilerplate,
 * and the assignment allows either. One store = one file.
 *
 * persist() middleware writes {user, token} to localStorage
 * => this IS the "Session Persistence" requirement: refresh the page
 * and you are still logged in.
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,

      // called after successful login/register
      setSession: ({ user, token }) => set({ user, token }),

      // called after profile updates so the session copy stays fresh
      setUser: (user) => set({ user }),

      logout: () => set({ user: null, token: null }),
    }),
    { name: 'taskflow_auth' } // localStorage key
  )
);

/** Convenience selectors (avoid re-rendering on unrelated changes) */
export const useUser = () => useAuthStore((s) => s.user);
export const useIsAuthenticated = () => useAuthStore((s) => Boolean(s.token));
