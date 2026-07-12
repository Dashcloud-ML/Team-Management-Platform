/**
 * FAKE DATABASE persisted in localStorage.
 *
 * VERSIONING: when the schema grows between phases (new collections),
 * an old db in localStorage would miss them and crash handlers.
 * If the stored version differs, we reseed. A real backend would run
 * migrations instead — we note this in the README assumptions.
 */
const KEY = 'taskflow_db';
const VERSION = 3;

const daysFromNow = (n) => new Date(Date.now() + n * 86400000).toISOString();

const seed = {
  version: VERSION,

  organization: {
    id: 1,
    name: 'Acme Inc.',
    description: 'Building delightful software, one sprint at a time.',
    timezone: 'Asia/Kolkata',
  },

  // prefs = notification preferences (Module 8) — the mock API checks
  // them before creating notifications (Module 9).
  users: [
    { id: 1, name: 'Admin User',    email: 'admin@taskflow.dev',  password: 'Admin@123',   role: 'ADMIN',           status: 'ACTIVE', avatar: null, prefs: { taskAssigned: true, comments: true, dueDates: true, projectUpdates: true } },
    { id: 2, name: 'Priya Manager', email: 'pm@taskflow.dev',     password: 'Manager@123', role: 'PROJECT_MANAGER', status: 'ACTIVE', avatar: null, prefs: { taskAssigned: true, comments: true, dueDates: true, projectUpdates: true } },
    { id: 3, name: 'Dev Member',    email: 'member@taskflow.dev', password: 'Member@123',  role: 'TEAM_MEMBER',     status: 'ACTIVE', avatar: null, prefs: { taskAssigned: true, comments: true, dueDates: true, projectUpdates: true } },
    { id: 4, name: 'Sara Design',   email: 'sara@taskflow.dev',   password: 'Member@123',  role: 'TEAM_MEMBER',     status: 'ACTIVE', avatar: null, prefs: { taskAssigned: true, comments: true, dueDates: true, projectUpdates: true } },
  ],

  teams: [
    { id: 1, name: 'Web Squad',    description: 'Everything browser-facing.', memberIds: [2, 3] },
    { id: 2, name: 'Design Guild', description: 'UI, UX and brand.',          memberIds: [4] },
  ],

  notifications: [
    { id: 1, userId: 3, type: 'taskAssigned', message: 'You were assigned "Build CMS integration"', read: false, createdAt: daysFromNow(-4) },
    { id: 2, userId: 3, type: 'comments',     message: 'Priya commented on "Offline mode spike"',   read: true,  createdAt: daysFromNow(-1) },
  ],

  projects: [
    { id: 1, name: 'Website Redesign',   description: 'New marketing site with CMS.',        priority: 'HIGH',   status: 'ACTIVE',    startDate: daysFromNow(-20), endDate: daysFromNow(15), archived: false, createdAt: daysFromNow(-20) },
    { id: 2, name: 'Mobile App v2',      description: 'React Native rewrite of the app.',    priority: 'MEDIUM', status: 'ACTIVE',    startDate: daysFromNow(-10), endDate: daysFromNow(40), archived: false, createdAt: daysFromNow(-10) },
    { id: 3, name: 'Internal Dashboard', description: 'Analytics dashboard for ops team.',   priority: 'LOW',    status: 'COMPLETED', startDate: daysFromNow(-60), endDate: daysFromNow(-5), archived: false, createdAt: daysFromNow(-60) },
    { id: 4, name: 'Legacy Migration',   description: 'Retired after scope change.',         priority: 'LOW',    status: 'ON_HOLD',   startDate: daysFromNow(-90), endDate: daysFromNow(-30), archived: true,  createdAt: daysFromNow(-90) },
  ],

  // Tasks are seeded now so dashboard stats/charts have real data.
  // Full task CRUD + Kanban arrives in Phase 3.
  tasks: [
    { id: 1,  projectId: 1, title: 'Design homepage hero',      status: 'COMPLETED',   assigneeId: 4, dueDate: daysFromNow(-8), description: 'Figma to production hero section.', comments: [{ id: 1, userId: 2, text: 'Looks great, shipping it.', createdAt: daysFromNow(-8) }], attachments: [{ id: 1, name: 'hero-mockup.png', size: 245000 }], createdAt: daysFromNow(-15) },
    { id: 2,  projectId: 1, title: 'Build CMS integration',     status: 'IN_PROGRESS', assigneeId: 3, dueDate: daysFromNow(3), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 3,  projectId: 1, title: 'SEO audit',                 status: 'TODO',        assigneeId: 2, dueDate: daysFromNow(6), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 4,  projectId: 1, title: 'Copywriting pass',          status: 'REVIEW',      assigneeId: 4, dueDate: daysFromNow(1), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 5,  projectId: 2, title: 'Auth screens',              status: 'COMPLETED',   assigneeId: 3, dueDate: daysFromNow(-2), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 6,  projectId: 2, title: 'Push notifications',        status: 'BACKLOG',     assigneeId: null, dueDate: null, description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 7,  projectId: 2, title: 'Offline mode spike',        status: 'IN_PROGRESS', assigneeId: 3, dueDate: daysFromNow(5), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 8,  projectId: 3, title: 'Chart components',          status: 'COMPLETED',   assigneeId: 4, dueDate: daysFromNow(-12), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 9,  projectId: 3, title: 'Export to CSV',             status: 'COMPLETED',   assigneeId: 2, dueDate: daysFromNow(-9), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
    { id: 10, projectId: 3, title: 'Access control review',     status: 'COMPLETED',   assigneeId: 1, dueDate: daysFromNow(-6), description: '', comments: [], attachments: [], createdAt: daysFromNow(-7) },
  ],

  activities: [
    { id: 1, type: 'PROJECT_CREATED', message: 'Priya Manager created project "Mobile App v2"', createdAt: daysFromNow(-10) },
    { id: 2, type: 'TASK_ASSIGNED',   message: 'Dev Member was assigned "Build CMS integration"', createdAt: daysFromNow(-4) },
    { id: 3, type: 'STATUS_CHANGED',  message: '"Design homepage hero" moved to Completed', createdAt: daysFromNow(-2) },
  ],

  resetTokens: [],
};

export function getDb() {
  const raw = localStorage.getItem(KEY);
  if (raw) {
    const db = JSON.parse(raw);
    if (db.version === VERSION) return db;
  }
  localStorage.setItem(KEY, JSON.stringify(seed));
  return structuredClone(seed);
}

export function saveDb(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

/** Append to the activity feed (newest first when queried). */
export function logActivity(db, type, message) {
  db.activities.push({ id: Date.now(), type, message, createdAt: new Date().toISOString() });
}
