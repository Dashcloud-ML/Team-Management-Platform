import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { projectsApi } from '@/api/projectsApi';
import { tasksApi } from '@/api/tasksApi';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import Avatar from '@/components/Avatar';
import { usersApi } from '@/api/usersApi';
import { TASK_STATUSES, STATUS_LABELS } from '@/utils/taskStatus';
import { formatDate } from '@/utils/format';

/**
 * MODULE 6: KANBAN BOARD — drag & drop with NATIVE HTML5 DnD
 * (zero dependencies; production apps often reach for
 * @hello-pangea/dnd for animations & accessibility — README note).
 *
 * How native DnD works:
 *  - card: draggable + onDragStart stores the task id in dataTransfer
 *  - column: onDragOver MUST call preventDefault() (otherwise the
 *    browser forbids dropping) + onDrop reads the id and moves the task
 *
 * OPTIMISTIC UPDATE — the key pattern here:
 *  1. update local state immediately (card moves instantly)
 *  2. PATCH the API in the background
 *  3. if the API fails -> revert to the previous state + show error
 * The UI feels instant while the server stays the source of truth.
 */
export default function KanbanBoardPage() {
  const { id } = useParams();
  const { data, loading, error } = useFetch(() => projectsApi.get(id), [id]);
  const { data: usersData } = useFetch(usersApi.list);

  const [tasks, setTasks] = useState([]);
  const [dragOver, setDragOver] = useState(null); // column highlight
  const [saveError, setSaveError] = useState('');

  // copy server tasks into local state once loaded (local copy is what we mutate optimistically)
  useEffect(() => {
    if (data?.tasks) setTasks(data.tasks);
  }, [data]);

  const userById = (uid) => usersData?.users.find((u) => u.id === uid);

  const onDrop = async (e, status) => {
    e.preventDefault();
    setDragOver(null);
    const taskId = Number(e.dataTransfer.getData('text/plain'));
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === status) return;

    const previous = tasks;                                            // keep for rollback
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status } : t))); // 1. optimistic
    try {
      await tasksApi.move(taskId, status);                             // 2. persist
      setSaveError('');
    } catch (err) {
      setTasks(previous);                                              // 3. rollback
      setSaveError(err.message);
    }
  };

  if (loading) return <Spinner label="Loading board…" />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <Link to={`/projects/${id}`} className="inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
            <ArrowLeft size={15} /> {data.project.name}
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">Kanban board</h1>
        </div>
      </div>

      <ErrorBanner message={saveError} />

      {/* 5 columns; horizontal scroll on small screens */}
      <div className="grid grid-cols-1 gap-4 overflow-x-auto md:grid-cols-3 xl:grid-cols-5">
        {TASK_STATUSES.map((status) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          return (
            <div
              key={status}
              onDragOver={(e) => { e.preventDefault(); setDragOver(status); }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => onDrop(e, status)}
              className={`flex min-h-[60vh] flex-col rounded-2xl p-3 transition-colors ${
                dragOver === status ? 'bg-brand-100/70 ring-2 ring-brand-500' : 'bg-slate-100'
              }`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">{STATUS_LABELS[status]}</h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500">{columnTasks.length}</span>
              </div>

              <div className="flex flex-1 flex-col gap-2">
                {columnTasks.map((task) => {
                  const assignee = userById(task.assigneeId);
                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', String(task.id))}
                      className="cursor-grab rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 active:cursor-grabbing"
                    >
                      <p className="text-sm font-medium text-slate-800">{task.title}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-slate-400">{task.dueDate ? `due ${formatDate(task.dueDate)}` : ''}</span>
                        {assignee && <Avatar user={assignee} size="sm" />}
                      </div>
                    </div>
                  );
                })}
                {columnTasks.length === 0 && (
                  <p className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">
                    Drop tasks here
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
