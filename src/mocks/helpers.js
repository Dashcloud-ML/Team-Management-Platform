import { HttpResponse } from 'msw';

/**
 * SHARED MOCK-API HELPERS.
 * Extracted from handlers.js when the handler set grew in Phase 3 —
 * same "extract when it repeats" rule we apply to React components.
 */
export const makeToken = (user) =>
  btoa(JSON.stringify({ sub: user.id, role: user.role, exp: Date.now() + 1000 * 60 * 60 }));

export const publicUser = ({ password, ...safe }) => safe;

/** Read the requesting user from the Bearer token (or null). */
export function currentUser(request, db) {
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    const payload = JSON.parse(atob(auth.replace('Bearer ', '')));
    if (payload.exp < Date.now()) return null;
    return db.users.find((u) => u.id === payload.sub) || null;
  } catch {
    return null;
  }
}

export const unauthorized = () => HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
export const forbidden = () => HttpResponse.json({ message: 'Forbidden' }, { status: 403 });

/**
 * Create an in-app notification for a user — RESPECTING their
 * notification preferences (Module 8 + 9 working together).
 * prefKey: taskAssigned | comments | dueDates | projectUpdates
 */
export function notify(db, userId, prefKey, message) {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return;
  const prefs = user.prefs || {};
  if (prefs[prefKey] === false) return; // user opted out of this type
  db.notifications.push({
    id: Date.now() + Math.random(),
    userId,
    type: prefKey,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  });
}
