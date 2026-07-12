import { http, HttpResponse, delay } from 'msw';
import { getDb } from './db';
import { currentUser, unauthorized, publicUser } from './helpers';

/**
 * MODULE 11: GLOBAL SEARCH — one endpoint searches projects, tasks,
 * teams and users. Results are grouped and capped at 5 per group
 * (a real API would use a search index; substring match is fine here).
 */
export const searchHandlers = [
  http.get('/api/search', async ({ request }) => {
    await delay(250);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();

    const q = (new URL(request.url).searchParams.get('q') || '').toLowerCase().trim();
    if (q.length < 2) return HttpResponse.json({ projects: [], tasks: [], teams: [], users: [] });

    const match = (...fields) => fields.some((f) => (f || '').toLowerCase().includes(q));

    return HttpResponse.json({
      projects: db.projects.filter((p) => !p.archived && match(p.name, p.description)).slice(0, 5)
        .map(({ id, name, status }) => ({ id, name, status })),
      tasks: db.tasks.filter((t) => match(t.title)).slice(0, 5)
        .map(({ id, title, status, projectId }) => ({ id, title, status, projectId })),
      teams: db.teams.filter((t) => match(t.name, t.description)).slice(0, 5)
        .map(({ id, name }) => ({ id, name })),
      users: db.users.filter((u) => match(u.name, u.email)).slice(0, 5).map(publicUser),
    });
  }),
];
