import { http, HttpResponse, delay } from 'msw';
import { getDb, saveDb } from './db';
import { currentUser, unauthorized, notify } from './helpers';

/**
 * MODULE 9 ENDPOINTS.
 * DUE-DATE REMINDERS are generated lazily: when the user fetches
 * notifications, we check their tasks due within 48h and create a
 * reminder once per task (a real backend would run a cron job —
 * mocks have no scheduler, so fetch-time is our trigger; see README).
 */
export const notificationHandlers = [
  http.get('/api/notifications', async ({ request }) => {
    await delay(300);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    // lazy due-date reminders
    const soon = Date.now() + 48 * 3600 * 1000;
    db.tasks
      .filter((t) => t.assigneeId === me.id && t.status !== 'COMPLETED' && t.dueDate)
      .filter((t) => new Date(t.dueDate).getTime() < soon)
      .forEach((t) => {
        const already = db.notifications.some(
          (n) => n.userId === me.id && n.type === 'dueDates' && n.message.includes(`"${t.title}"`)
        );
        if (!already) notify(db, me.id, 'dueDates', `"${t.title}" is due soon`);
      });
    saveDb(db);

    const mine = db.notifications
      .filter((n) => n.userId === me.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json({
      notifications: mine,
      unread: mine.filter((n) => !n.read).length,
    });
  }),

  http.patch('/api/notifications/:id/read', async ({ request, params }) => {
    await delay(200);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();
    const n = db.notifications.find((x) => x.id === Number(params.id) && x.userId === me.id);
    if (n) n.read = true;
    saveDb(db);
    return HttpResponse.json({ ok: true });
  }),

  http.post('/api/notifications/read-all', async ({ request }) => {
    await delay(300);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();
    db.notifications.forEach((n) => { if (n.userId === me.id) n.read = true; });
    saveDb(db);
    return HttpResponse.json({ ok: true });
  }),
];
