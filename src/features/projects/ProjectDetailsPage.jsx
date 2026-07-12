import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, KanbanSquare, MessageSquare, Paperclip, Pencil, Plus, Trash2 } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { projectsApi } from '@/api/projectsApi';
import { tasksApi } from '@/api/tasksApi';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import Badge from '@/components/Badge';
import ConfirmDialog from '@/components/ConfirmDialog';
import { formatDate } from '@/utils/format';
import TaskFormModal from '@/features/tasks/TaskFormModal';
import TaskDetailsModal from '@/features/tasks/TaskDetailsModal';

/**
 * PROJECT DETAILS — now the home of MODULE 5 (Task Management):
 * create / edit / delete / assign / due dates, plus comments &
 * attachments via the details modal. Kanban view links from here.
 */
export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useFetch(() => projectsApi.get(id), [id]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);  // taskId for details modal
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  if (loading) return <Spinner label="Loading project…" />;
  if (error) return <ErrorBanner message={error} />;

  const { project, tasks } = data;
  const done = tasks.filter((t) => t.status === 'COMPLETED').length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (t) => { setEditing(t); setFormOpen(true); };

  const confirmDelete = async () => {
    try {
      setBusy(true);
      await tasksApi.remove(deleting.id);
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
      <Link to="/projects" className="mb-4 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
        <ArrowLeft size={15} /> Back to projects
      </Link>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-800">{project.name}</h1>
          <Badge value={project.status} />
          <Badge value={project.priority} />
        </div>
        <p className="mt-2 text-slate-600">{project.description}</p>
        <p className="mt-3 text-sm text-slate-500">
          {formatDate(project.startDate)} → {formatDate(project.endDate)} · {done}/{tasks.length} tasks completed ({pct}%)
        </p>
        <div className="mt-3 h-2 max-w-md rounded-full bg-slate-100">
          <div className="h-2 rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mb-3 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Tasks</h2>
        <div className="flex gap-2">
          <Link
            to={`/projects/${project.id}/board`}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <KanbanSquare size={16} /> Kanban board
          </Link>
          <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            <Plus size={16} /> New task
          </button>
        </div>
      </div>

      <ErrorBanner message={actionError} />

      {tasks.length === 0 ? (
        <p className="text-sm text-slate-500">No tasks yet — create the first one.</p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          {tasks.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 px-5 py-3">
              <button onClick={() => setViewing(t.id)} className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-medium text-slate-800 hover:text-brand-600">{t.title}</p>
                <p className="mt-0.5 flex items-center gap-3 text-xs text-slate-400">
                  {t.dueDate && <span>due {formatDate(t.dueDate)}</span>}
                  <span className="flex items-center gap-1"><MessageSquare size={11} /> {t.comments?.length || 0}</span>
                  <span className="flex items-center gap-1"><Paperclip size={11} /> {t.attachments?.length || 0}</span>
                </p>
              </button>
              <Badge value={t.status} />
              <div className="flex gap-1">
                <button onClick={() => openEdit(t)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" title="Edit">
                  <Pencil size={14} />
                </button>
                <button onClick={() => setDeleting(t)} className="rounded-lg p-2 text-red-400 hover:bg-red-50" title="Delete">
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <TaskFormModal open={formOpen} onClose={() => setFormOpen(false)} onSaved={refetch} projectId={project.id} task={editing} />
      {viewing && <TaskDetailsModal taskId={viewing} open={Boolean(viewing)} onClose={() => { setViewing(null); refetch(); }} />}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        busy={busy}
        title="Delete task"
        message={`Delete "${deleting?.title}"? This cannot be undone.`}
      />
    </div>
  );
}
