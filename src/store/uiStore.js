import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * UI PREFERENCES STORE — client-only state (theme choice), persisted
 * so it survives refresh. Kept separate from authStore: different
 * lifecycle (theme survives logout), different concern.
 */
export const useUiStore = create(
  persist(
    (set) => ({
      theme: 'indigo',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'taskflow_ui' }
  )
);
