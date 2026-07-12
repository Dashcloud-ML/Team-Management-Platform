import { http, HttpResponse, delay } from 'msw';
import { getDb, saveDb, logActivity } from './db';
import { makeToken, publicUser, currentUser, unauthorized, forbidden } from './helpers';

/**
 * MOCK API ENDPOINTS.
 * Phase 1: auth. Phase 2 adds: dashboard, activities, users,
 * organization, projects. Note that AGGREGATION (stats, chart data)
 * happens here "server-side" — the frontend receives ready numbers,
 * exactly like a real API would provide.
 */
export const handlers = [
  /* ============================ AUTH ============================ */

  http.post('/api/auth/register', async ({ request }) => {
    await delay(600);
    const body = await request.json();
    const db = getDb();
    if (db.users.some((u) => u.email === body.email)) {
      return HttpResponse.json({ message: 'Email already registered' }, { status: 409 });
    }
    const user = { id: Date.now(), name: body.name, email: body.email, password: body.password, role: body.role || 'TEAM_MEMBER', status: 'ACTIVE' };
    db.users.push(user);
    saveDb(db);
    return HttpResponse.json({ user: publicUser(user), token: makeToken(user) }, { status: 201 });
  }),

  http.post('/api/auth/login', async ({ request }) => {
    await delay(600);
    const { email, password } = await request.json();
    const db = getDb();
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    return HttpResponse.json({ user: publicUser(user), token: makeToken(user) });
  }),

  http.post('/api/auth/forgot-password', async ({ request }) => {
    await delay(600);
    const { email } = await request.json();
    const db = getDb();
    if (!db.users.some((u) => u.email === email)) {
      return HttpResponse.json({ message: 'No account with that email' }, { status: 404 });
    }
    const token = Math.random().toString(36).slice(2, 10);
    db.resetTokens.push({ email, token });
    saveDb(db);
    return HttpResponse.json({ message: 'Reset link generated', demoToken: token });
  }),

  http.post('/api/auth/reset-password', async ({ request }) => {
    await delay(600);
    const { token, password } = await request.json();
    const db = getDb();
    const entry = db.resetTokens.find((t) => t.token === token);
    if (!entry) return HttpResponse.json({ message: 'Invalid or expired reset token' }, { status: 400 });
    const user = db.users.find((u) => u.email === entry.email);
    user.password = password;
    db.resetTokens = db.resetTokens.filter((t) => t.token !== token);
    saveDb(db);
    return HttpResponse.json({ message: 'Password updated. Please log in.' });
  }),

  http.get('/api/auth/me', async ({ request }) => {
    await delay(300);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    return HttpResponse.json({ user: publicUser(user) });
  }),

  /* ========================== DASHBOARD ========================= */

  // GET /api/dashboard/stats — the 5 stat cards
  http.get('/api/dashboard/stats', async ({ request }) => {
    await delay(400);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();

    const live = db.projects.filter((p) => !p.archived);
    return HttpResponse.json({
      totalProjects: live.length,
      activeProjects: live.filter((p) => p.status === 'ACTIVE').length,
      totalUsers: db.users.length,
      completedTasks: db.tasks.filter((t) => t.status === 'COMPLETED').length,
      pendingTasks: db.tasks.filter((t) => t.status !== 'COMPLETED').length,
    });
  }),

  // GET /api/dashboard/charts — ready-to-plot datasets for all 3 charts
  http.get('/api/dashboard/charts', async ({ request }) => {
    await delay(500);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();

    // 1) Task status distribution (pie)
    const statuses = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'];
    const taskStatus = statuses.map((s) => ({
      name: s.replace('_', ' '),
      value: db.tasks.filter((t) => t.status === s).length,
    }));

    // 2) Project progress = % of its tasks completed (bar)
    const projectProgress = db.projects
      .filter((p) => !p.archived)
      .map((p) => {
        const tasks = db.tasks.filter((t) => t.projectId === p.id);
        const done = tasks.filter((t) => t.status === 'COMPLETED').length;
        return {
          name: p.name,
          progress: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
        };
      });

    // 3) Team productivity = completed tasks per user (bar)
    const teamProductivity = db.users.map((u) => ({
      name: u.name.split(' ')[0],
      completed: db.tasks.filter((t) => t.assigneeId === u.id && t.status === 'COMPLETED').length,
    }));

    return HttpResponse.json({ taskStatus, projectProgress, teamProductivity });
  }),

  // GET /api/activities — recent feed, newest first
  http.get('/api/activities', async ({ request }) => {
    await delay(300);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();
    const items = [...db.activities].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10);
    return HttpResponse.json({ activities: items });
  }),

  /* =========================== USERS =========================== */

  http.get('/api/users', async ({ request }) => {
    await delay(300);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();
    return HttpResponse.json({ users: db.users.map(publicUser) });
  }),

  /* ======================== ORGANIZATION ======================== */
  // RBAC enforced SERVER-SIDE too: hiding a page in the UI is not
  // security — the API must also refuse non-admins (403).

  http.get('/api/organization', async ({ request }) => {
    await delay(300);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();
    return HttpResponse.json({ organization: db.organization, members: db.users.map(publicUser) });
  }),

  http.patch('/api/organization', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role !== 'ADMIN') return forbidden();

    const body = await request.json();
    db.organization = { ...db.organization, ...body };
    saveDb(db);
    return HttpResponse.json({ organization: db.organization });
  }),

  // POST /api/organization/invite — creates the member directly (mock
  // stand-in for a real email invitation flow; noted in README).
  http.post('/api/organization/invite', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role !== 'ADMIN') return forbidden();

    const { name, email, role } = await request.json();
    if (db.users.some((u) => u.email === email)) {
      return HttpResponse.json({ message: 'A member with this email already exists' }, { status: 409 });
    }
    const member = { id: Date.now(), name, email, password: 'Welcome@123', role, status: 'INVITED' };
    db.users.push(member);
    logActivity(db, 'MEMBER_INVITED', `${user.name} invited ${name} as ${role.replace('_', ' ').toLowerCase()}`);
    saveDb(db);
    return HttpResponse.json({ user: publicUser(member) }, { status: 201 });
  }),

  http.delete('/api/organization/members/:id', async ({ request, params }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role !== 'ADMIN') return forbidden();

    const id = Number(params.id);
    if (id === user.id) {
      return HttpResponse.json({ message: 'You cannot remove yourself' }, { status: 400 });
    }
    const target = db.users.find((u) => u.id === id);
    if (!target) return HttpResponse.json({ message: 'Member not found' }, { status: 404 });

    db.users = db.users.filter((u) => u.id !== id);
    logActivity(db, 'MEMBER_REMOVED', `${user.name} removed ${target.name} from the organization`);
    saveDb(db);
    return HttpResponse.json({ ok: true });
  }),

  http.patch('/api/organization/members/:id/role', async ({ request, params }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role !== 'ADMIN') return forbidden();

    const id = Number(params.id);
    if (id === user.id) {
      return HttpResponse.json({ message: 'You cannot change your own role' }, { status: 400 });
    }
    const { role } = await request.json();
    const target = db.users.find((u) => u.id === id);
    if (!target) return HttpResponse.json({ message: 'Member not found' }, { status: 404 });

    target.role = role;
    logActivity(db, 'ROLE_CHANGED', `${user.name} made ${target.name} a ${role.replace('_', ' ').toLowerCase()}`);
    saveDb(db);
    return HttpResponse.json({ user: publicUser(target) });
  }),

  /* ========================== PROJECTS ========================== */

  // GET /api/projects?status=&archived=  (list + filters)
  http.get('/api/projects', async ({ request }) => {
    await delay(400);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();

    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const archived = url.searchParams.get('archived') === 'true';

    let projects = db.projects.filter((p) => p.archived === archived);
    if (status) projects = projects.filter((p) => p.status === status);

    // enrich with task counts so cards can show progress
    const withCounts = projects.map((p) => {
      const tasks = db.tasks.filter((t) => t.projectId === p.id);
      const done = tasks.filter((t) => t.status === 'COMPLETED').length;
      return { ...p, taskCount: tasks.length, completedCount: done };
    });
    return HttpResponse.json({ projects: withCounts });
  }),

  http.get('/api/projects/:id', async ({ request, params }) => {
    await delay(400);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();
    const project = db.projects.find((p) => p.id === Number(params.id));
    if (!project) return HttpResponse.json({ message: 'Project not found' }, { status: 404 });
    const tasks = db.tasks.filter((t) => t.projectId === project.id);
    return HttpResponse.json({ project, tasks });
  }),

  http.post('/api/projects', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role === 'TEAM_MEMBER') return forbidden(); // members can't create projects

    const body = await request.json();
    const project = { id: Date.now(), ...body, archived: false, createdAt: new Date().toISOString() };
    db.projects.push(project);
    logActivity(db, 'PROJECT_CREATED', `${user.name} created project "${project.name}"`);
    saveDb(db);
    return HttpResponse.json({ project }, { status: 201 });
  }),

  http.patch('/api/projects/:id', async ({ request, params }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role === 'TEAM_MEMBER') return forbidden();

    const project = db.projects.find((p) => p.id === Number(params.id));
    if (!project) return HttpResponse.json({ message: 'Project not found' }, { status: 404 });

    const body = await request.json();
    Object.assign(project, body);
    if ('archived' in body) {
      logActivity(db, 'PROJECT_UPDATED', `${user.name} ${body.archived ? 'archived' : 'restored'} "${project.name}"`);
    } else {
      logActivity(db, 'PROJECT_UPDATED', `${user.name} updated project "${project.name}"`);
    }
    saveDb(db);
    return HttpResponse.json({ project });
  }),

  http.delete('/api/projects/:id', async ({ request, params }) => {
    await delay(500);
    const db = getDb();
    const user = currentUser(request, db);
    if (!user) return unauthorized();
    if (user.role !== 'ADMIN' && user.role !== 'PROJECT_MANAGER') return forbidden();

    const project = db.projects.find((p) => p.id === Number(params.id));
    if (!project) return HttpResponse.json({ message: 'Project not found' }, { status: 404 });

    db.projects = db.projects.filter((p) => p.id !== project.id);
    db.tasks = db.tasks.filter((t) => t.projectId !== project.id); // cascade delete
    logActivity(db, 'PROJECT_DELETED', `${user.name} deleted project "${project.name}"`);
    saveDb(db);
    return HttpResponse.json({ ok: true });
  }),
];
