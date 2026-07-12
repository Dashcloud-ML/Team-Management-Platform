import { http, HttpResponse, delay } from 'msw';
import { getDb, saveDb, logActivity } from './db';
import { currentUser, unauthorized, notify } from './helpers';

/**
 * MODULE 5 ENDPOINTS: task CRUD, status changes (Kanban), comments,
 * attachments. Notifications are created as SIDE EFFECTS of mutations
 * — assign a task and the assignee gets notified (if their prefs allow).
 */
const findTask = (db, id) => db.tasks.find((t) => t.id === Number(id));
const userName = (db, id) => db.users.find((u) => u.id === id)?.name || 'Someone';

export const taskHandlers = [
  // POST /api/tasks
  http.post('/api/tasks', async ({ request }) => {
    await delay(500);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const body = await request.json();
    const task = {
      id: Date.now(),
      comments: [],
      attachments: [],
      createdAt: new Date().toISOString(),
      ...body,
      assigneeId: body.assigneeId ? Number(body.assigneeId) : null,
    };
    db.tasks.push(task);
    logActivity(db, 'TASK_ASSIGNED', `${me.name} created task "${task.title}"`);
    if (task.assigneeId && task.assigneeId !== me.id) {
      notify(db, task.assigneeId, 'taskAssigned', `You were assigned "${task.title}"`);
    }
    saveDb(db);
    return HttpResponse.json({ task }, { status: 201 });
  }),

  // PATCH /api/tasks/:id — edit fields OR move status (Kanban uses this)
  http.patch('/api/tasks/:id', async ({ request, params }) => {
    await delay(400);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const task = findTask(db, params.id);
    if (!task) return HttpResponse.json({ message: 'Task not found' }, { status: 404 });

    const body = await request.json();
    const prevAssignee = task.assigneeId;
    const prevStatus = task.status;
    Object.assign(task, body, body.assigneeId !== undefined ? { assigneeId: body.assigneeId ? Number(body.assigneeId) : null } : {});

    if (body.status && body.status !== prevStatus) {
      logActivity(db, 'STATUS_CHANGED', `"${task.title}" moved to ${body.status.replace('_', ' ').toLowerCase()}`);
    }
    if (body.assigneeId !== undefined && task.assigneeId && task.assigneeId !== prevAssignee && task.assigneeId !== me.id) {
      notify(db, task.assigneeId, 'taskAssigned', `You were assigned "${task.title}"`);
    }
    saveDb(db);
    return HttpResponse.json({ task });
  }),

  // DELETE /api/tasks/:id
  http.delete('/api/tasks/:id', async ({ request, params }) => {
    await delay(400);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const task = findTask(db, params.id);
    if (!task) return HttpResponse.json({ message: 'Task not found' }, { status: 404 });
    db.tasks = db.tasks.filter((t) => t.id !== task.id);
    saveDb(db);
    return HttpResponse.json({ ok: true });
  }),

  // POST /api/tasks/:id/comments
  http.post('/api/tasks/:id/comments', async ({ request, params }) => {
    await delay(400);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const task = findTask(db, params.id);
    if (!task) return HttpResponse.json({ message: 'Task not found' }, { status: 404 });

    const { text } = await request.json();
    const comment = { id: Date.now(), userId: me.id, text, createdAt: new Date().toISOString() };
    task.comments.push(comment);
    logActivity(db, 'STATUS_CHANGED', `${me.name} commented on "${task.title}"`);
    if (task.assigneeId && task.assigneeId !== me.id) {
      notify(db, task.assigneeId, 'comments', `${me.name} commented on "${task.title}"`);
    }
    saveDb(db);
    return HttpResponse.json({ comment: { ...comment, userName: me.name } }, { status: 201 });
  }),

  // POST /api/tasks/:id/attachments — mock stores METADATA only
  // (name + size). Real apps upload the binary to S3/storage and
  // save the URL; localStorage can't hold binaries. Noted in README.
  http.post('/api/tasks/:id/attachments', async ({ request, params }) => {
    await delay(500);
    const db = getDb();
    const me = currentUser(request, db);
    if (!me) return unauthorized();

    const task = findTask(db, params.id);
    if (!task) return HttpResponse.json({ message: 'Task not found' }, { status: 404 });

    const { name, size } = await request.json();
    const attachment = { id: Date.now(), name, size };
    task.attachments.push(attachment);
    saveDb(db);
    return HttpResponse.json({ attachment }, { status: 201 });
  }),

  // helper for UIs that need names on comments
  http.get('/api/tasks/:id', async ({ request, params }) => {
    await delay(300);
    const db = getDb();
    if (!currentUser(request, db)) return unauthorized();
    const task = findTask(db, params.id);
    if (!task) return HttpResponse.json({ message: 'Task not found' }, { status: 404 });
    const comments = task.comments.map((c) => ({ ...c, userName: userName(db, c.userId) }));
    return HttpResponse.json({ task: { ...task, comments } });
  }),
];
