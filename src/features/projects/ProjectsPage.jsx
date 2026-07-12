import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { projectsApi } from '@/api/projectsApi';
import PageHeader from '@/components/PageHeader';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import EmptyState from '@/components/EmptyState';
import RoleGate from '@/components/RoleGate';
import ConfirmDialog from '@/components/ConfirmDialog';
import { ROLES } from '@/utils/roles';
import ProjectCard from './ProjectCard';
import ProjectFormModal from './ProjectFormModal';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'PLANNING', label: 'Planning' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_HOLD', label: 'On hold' },
  { value: 'COMPLETED', label: 'Completed' },
];

/**
 * MODULE 4: PROJECT MANAGEMENT.
 * List + status filter + archived toggle; create/edit modal;
 * archive/restore; delete with confirmation.
 *
 * Filters are part of the FETCH (query params), not client-side
 * filtering: `useFetch(..., [status, showArchived])` re-runs the
 * request whenever a filter changes — like a real paginated API.
 */
export default function ProjectsPage() {
  const [status, setStatus] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    () => projectsApi.list({ status: status || undefined, archived: showArchived }),
    [status, showArchived]
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);   // project being edited (null = create)
  const [deleting, setDeleting] = useState(null); // project pending delete
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const projects = data?.projects || [];

  // useMemo demo: derived value recomputes only when its inputs change
  const headline = useMemo(
    () => `${projects.length} ${showArchived ? 'archived ' : ''}project${projects.length === 1 ? '' : 's'}`,
    [projects.length, showArchived]
  );

  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p) => { setEditing(p); setFormOpen(true); };

  const archive = async (p) => {
    try {
      setActionError('');
      await projectsApi.archive(p.id, !p.archived);
      refetch();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const confirmDelete = async () => {
    try {
      setBusy(true);
      await projectsApi.remove(deleting.id);
      setDeleting(null);
      refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle={headline}
        action={
          <RoleGate allow={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
            <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              <Plus size={16} /> New project
            </button>
          </RoleGate>
        }
      />

      {/* Filters */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setStatus(t.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
              status === t.value ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
          Show archived
        </label>
      </div>

      <ErrorBanner message={error || actionError} />

      {loading ? (
        <Spinner label="Loading projects…" />
      ) : projects.length === 0 ? (
        <EmptyState
          title={showArchived ? 'No archived projects' : 'No projects yet'}
          hint={showArchived ? 'Archived projects will appear here.' : 'Create your first project to get started.'}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} onEdit={openEdit} onArchive={archive} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <ProjectFormModal open={formOpen} onClose={() => setFormOpen(false)} onSaved={refetch} project={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        busy={busy}
        title="Delete project"
        message={`Delete "${deleting?.name}" and all of its tasks? This cannot be undone.`}
      />
    </div>
  );
}
