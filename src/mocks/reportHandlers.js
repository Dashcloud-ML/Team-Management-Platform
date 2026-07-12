import { http, HttpResponse, delay } from 'msw';
import { getDb } from './db';
import { currentUser, unauthorized } from './helpers';

/**
 * MODULE 10: REPORTING — aggregated on the "server" like every other
 * stat. The frontend renders tables and handles the EXPORTS (CSV/PDF),
 * because exporting what the user sees is a client concern.
 */
export const reportHandlers = [
  http.get('/api/reports', async ({ request }) => {
    await delay(500);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();

    const projectReport = db.projects
      .filter((p) => !p.archived)
      .map((p) => {
        const tasks = db.tasks.filter((t) => t.projectId === p.id);
        const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
        const pending = tasks.length - completed;
        return {
          project: p.name,
          status: p.status,
          completion: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
          completed,
          pending,
        };
      });

    const teamReport = db.users.map((u) => {
      const assigned = db.tasks.filter((t) => t.assigneeId === u.id);
      const completed = assigned.filter((t) => t.status === 'COMPLETED').length;
      return {
        member: u.name,
        role: u.role,
        assigned: assigned.length,
        completed,
        productivity: assigned.length ? Math.round((completed / assigned.length) * 100) : 0,
      };
    });

    return HttpResponse.json({ projectReport, teamReport });
  }),
];
