import { http, HttpResponse, delay } from 'msw';
import { getDb, saveDb } from './db';
import { currentUser, unauthorized, publicUser } from './helpers';

/**
 * MODULE 8 ENDPOINTS: profile update (incl. avatar as a data URL),
 * password change (verifies the current password), preferences.
 */
export const profileHandlers = [
  http.patch('/api/profile', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const body = await request.json(); // { name?, avatar? }
    if (body.name) me.name = body.name;
    if (body.avatar !== undefined) me.avatar = body.avatar;
    saveDb(db);
    return HttpResponse.json({ user: publicUser(me) });
  }),

  http.post('/api/profile/password', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const { currentPassword, newPassword } = await request.json();
    if (me.password !== currentPassword) {
      return HttpResponse.json({ message: 'Current password is incorrect' }, { status: 400 });
    }
    me.password = newPassword;
    saveDb(db);
    return HttpResponse.json({ message: 'Password changed' });
  }),

  http.patch('/api/profile/preferences', async ({ request }) => {
    await delay(400);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const prefs = await request.json();
    me.prefs = { ...me.prefs, ...prefs };
    saveDb(db);
    return HttpResponse.json({ user: publicUser(me) });
  }),
];
