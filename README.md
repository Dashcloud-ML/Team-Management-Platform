# TaskFlow — Multi-Tenant Project & Team Management Platform

A production-style project management application (Jira/Asana/Trello class) built as a React.js full-time evaluation assignment. All 12 functional modules implemented.

**Live demo:** https://team-management-platform-six.vercel.app/

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@taskflow.dev | Admin@123 |
| Project Manager | pm@taskflow.dev | Manager@123 |
| Team Member | member@taskflow.dev | Member@123 |

## Features (all 12 assignment modules)

1. **Auth & Authorization** — register, login, forgot/reset password, logout, JWT flow, protected routes, role-based access (Admin / PM / Member) enforced at UI, route AND API level, session persistence.
2. **Dashboard** — 5 live stats, recent-activity feed, 3 charts (task status distribution, project progress, team productivity) built with Recharts.
3. **Organization** — edit branding, invite members, remove members, assign roles (Admin only).
4. **Projects** — create/update/delete/archive, status filters, details page with progress.
5. **Tasks** — full CRUD, assignment, due dates, comments, attachments (metadata).
6. **Kanban** — 5-column drag & drop (native HTML5 DnD) with optimistic updates + rollback on failure.
7. **Teams** — create, add/remove members, per-team performance overview.
8. **Profile** — name, avatar upload (FileReader → data URL), change password, notification preferences.
9. **Notifications** — bell with unread badge, mark one/all read, generated as API side effects and gated by user preferences; lazy due-date reminders.
10. **Reports** — project & team reports with CSV export (Blob) and PDF export (jsPDF, dynamically imported).
11. **Global Search** — debounced (custom `useDebounce` hook), grouped results across projects/tasks/teams/users.
12. **Settings** — organization branding + timezone (Admin), runtime theme switching via CSS-variable design tokens.

## Tech stack & architecture decisions

| Concern | Choice | Why |
|---|---|---|
| Build | Vite | instant dev server, optimized bundles |
| State | Zustand + persist | same power as Redux Toolkit, ~90% less boilerplate; `persist` = session persistence; readable outside React (`getState()`) which the axios interceptors need |
| Server state | custom `useFetch` hook | loading/error/data/refetch in one place; clean separation from client state (production: TanStack Query) |
| Routing | React Router v6 | nested layout routes compose `ProtectedRoute → AppLayout → page` |
| HTTP | Axios instance + interceptors | token injection & centralized error normalization in one file (`src/api/axios.js`); global 401 → logout |
| Forms | React Hook Form + Zod | declarative schemas, cross-field rules via `.refine()`, minimal re-renders |
| UI | Tailwind CSS | utility-first; reusable classes via `@layer components`; brand palette reads **CSS variables**, enabling the runtime theme picker |
| Mock backend | **MSW** | intercepts real HTTP at the network layer, so axios/JWT/interceptor code is identical to production and works on the deployed site; "database" persists in localStorage with schema versioning |
| Charts | Recharts | declarative, responsive |
| PDF | jsPDF + autotable | **dynamically imported** on click so the ~350 KB library never loads unless used |

### Why MSW instead of a real backend
The assignment evaluates frontend skills but requires JWT auth, interceptors and a live deployment — with no backend provided. MSW registers a service worker that intercepts genuine network requests, so every axios call, header and status code behaves exactly as against a real API. Swapping to a real backend is a one-line `baseURL` change.

## Folder structure

```
src/
  api/         axios instance (interceptors) + one module per resource
  components/  reusable UI (Modal, Badge, ConfirmDialog, FormField, …)
  features/    one folder per domain feature (auth, dashboard, projects,
               tasks, kanban, teams, organization, profile, reports, settings)
  hooks/       useFetch (server state), useDebounce (search)
  layouts/     AuthLayout (card), AppLayout (sidebar + topbar shell)
  mocks/       MSW handlers split by resource + localStorage "database"
  pages/       standalone pages (403)
  store/       Zustand stores (auth session, UI preferences)
  tests/       integration tests (auth, project, task flows)
  utils/       constants & helpers (roles, statuses, themes, exports)
```

## Setup

```bash
npm install
npx msw init public --save   # only if public/mockServiceWorker.js is missing
npm run dev                  # http://localhost:5173
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `npm run preview` | production build / local preview |
| `npm test` | Vitest + React Testing Library (17 tests: unit for components/hooks/utils, integration for auth, project-creation and task-management flows via `msw/node`) |
| `npm run lint` / `npm run format` | ESLint / Prettier |

## Performance optimizations

- **Code splitting** — every route is `lazy()`-loaded; Recharts ships only inside the Dashboard chunk.
- **Dynamic import** — jsPDF loads only when the user clicks Export PDF.
- **Memoization** — `React.memo` on list items (ProjectCard, StatCard), `useMemo` for derived values, narrow Zustand selectors so components re-render only on relevant state.
- **Debouncing** — global search sends one request per pause, not per keystroke.
- **Optimistic UI** — Kanban moves render instantly with rollback on API failure.
- **Virtualized lists** — deliberately not added: largest lists here are tens of items; virtualization (e.g. `react-window`) pays off from hundreds/thousands of rows and would add complexity with no measurable win ("where applicable" judgment call).

## Environment variables

None required (mock backend). Against a real API, set `VITE_API_URL` and use it as the axios `baseURL`.

## Assumptions

- Backend is mocked with MSW; the JWT is simulated (base64 payload with expiry) — frontend token *handling* is identical to real JWT usage.
- Password-reset token is shown on screen instead of emailed.
- Invited members are created as `INVITED` users directly (no email delivery in a mock).
- Attachments store metadata only (localStorage cannot hold binaries; real apps upload to object storage).
- Due-date reminders are generated at notification-fetch time (mocks have no scheduler/cron).
- Database schema is versioned; version bumps reseed (a real backend would run migrations).

## Deployment (Vercel)

1. Push to GitHub.
2. Vercel → Add New Project → import the repo. Framework preset **Vite** (build `npm run build`, output `dist`) is detected automatically.
3. `vercel.json` (included) rewrites all routes to `index.html` so deep links like `/projects/2/board` survive refresh — the classic SPA 404 fix.
4. Deploy; the MSW service worker ships with the site, so the demo is fully functional in production.

Netlify equivalent: build `npm run build`, publish `dist`, add a `_redirects` file containing `/* /index.html 200`.
