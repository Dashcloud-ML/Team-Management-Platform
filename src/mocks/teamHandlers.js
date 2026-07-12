import { http, HttpResponse, delay } from 'msw';
import { getDb, saveDb } from './db';
import { currentUser, unauthorized, forbidden, publicUser } from './helpers';

/**
 * MODULE 7 ENDPOINTS. The list endpoint computes each team's
 * PERFORMANCE (completed vs total tasks across its members) —
 * aggregation on the "server", plain rendering on the client.
 */
export const teamHandlers = [
  http.get('/api/teams', async ({ request }) => {
    await delay(400);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();

    const teams = db.teams.map((team) => {
      const members = team.memberIds
        .map((id) => db.users.find((u) => u.id === id))
        .filter(Boolean)
        .map(publicUser);
      const tasks = db.tasks.filter((t) => team.memberIds.includes(t.assigneeId));
      const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
      return { ...team, members, stats: { total: tasks.length, completed } };
    });
    return HttpResponse.json({ teams });
  }),

  http.post('/api/teams', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();
    if (me.role === 'TEAM_MEMBER') return forbidden();

    const { name, description } = await request.json();
    const team = { id: Date.now(), name, description, memberIds: [] };
    db.teams.push(team);
    saveDb(db);
    return HttpResponse.json({ team }, { status: 201 });
  }),

  // PATCH /api/teams/:id — add/remove members: { add: userId } or { remove: userId }
  http.patch('/api/teams/:id', async ({ request, params }) => {
    await delay(400);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();
    if (me.role === 'TEAM_MEMBER') return forbidden();

    const team = db.teams.find((t) => t.id === Number(params.id));
    if (!team) return HttpResponse.json({ message: 'Team not found' }, { status: 404 });

    const body = await request.json();
    if (body.add && !team.memberIds.includes(Number(body.add))) team.memberIds.push(Number(body.add));
    if (body.remove) team.memberIds = team.memberIds.filter((id) => id !== Number(body.remove));
    saveDb(db);
    return HttpResponse.json({ team });
  }),

  http.delete('/api/teams/:id', async ({ request, params }) => {
    await delay(400);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();
    if (me.role === 'TEAM_MEMBER') return forbidden();
    db.teams = db.teams.filter((t) => t.id !== Number(params.id));
    saveDb(db);
    return HttpResponse.json({ ok: true });
  }),
];
