import { useState } from 'react';
import { Paperclip, Send } from 'lucide-react';
import Modal from '@/components/Modal';
import Badge from '@/components/Badge';
import ErrorBanner from '@/components/ErrorBanner';
import Spinner from '@/components/Spinner';
import { useFetch } from '@/hooks/useFetch';
import { tasksApi } from '@/api/tasksApi';
import { formatDate, timeAgo } from '@/utils/format';

/**
 * MODULE 5: task details — COMMENTS + ATTACHMENTS.
 * Attachments: we read the picked file's name/size and store metadata
 * (mock backends can't hold binaries — a real app uploads to storage
 * and saves a URL).
 */
const formatSize = (bytes) => (bytes > 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} KB`);

export default function TaskDetailsModal({ taskId, open, onClose }) {
  const { data, loading, refetch } = useFetch(() => tasksApi.get(taskId), [taskId]);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const task = data?.task;

  const sendComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      setBusy(true);
      await tasksApi.addComment(taskId, comment.trim());
      setComment('');
      refetch();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const attach = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await tasksApi.addAttachment(taskId, { name: file.name, size: file.size });
      refetch();
    } catch (err) {
      setError(err.message);
    } finally {
      e.target.value = ''; // allow re-picking the same file
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={task?.title || 'Task'}>
      {loading || !task ? (
        <Spinner label="Loading task…" />
      ) : (
        <div className="space-y-5">
          <ErrorBanner message={error} />

          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <Badge value={task.status} />
            {task.dueDate && <span>due {formatDate(task.dueDate)}</span>}
          </div>
          {task.description && <p className="text-sm text-slate-600">{task.description}</p>}

          {/* Attachments */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">Attachments</h3>
              <label className="flex cursor-pointer items-center gap-1 text-xs font-medium text-brand-600 hover:underline">
                <Paperclip size={13} /> Add file
                <input type="file" className="hidden" onChange={attach} />
              </label>
            </div>
            {task.attachments.length === 0 ? (
              <p className="text-xs text-slate-400">No attachments.</p>
            ) : (
              <ul className="space-y-1">
                {task.attachments.map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                    <span className="truncate">{a.name}</span>
                    <span className="text-slate-400">{formatSize(a.size)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Comments */}
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Comments</h3>
            <ul className="max-h-48 space-y-3 overflow-y-auto">
              {task.comments.length === 0 && <li className="text-xs text-slate-400">No comments yet.</li>}
              {task.comments.map((c) => (
                <li key={c.id} className="rounded-xl bg-slate-50 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-700">
                    {c.userName} <span className="font-normal text-slate-400">· {timeAgo(c.createdAt)}</span>
                  </p>
                  <p className="mt-0.5 text-sm text-slate-700">{c.text}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={sendComment} className="mt-3 flex gap-2">
              <input
                className="input"
                placeholder="Write a comment…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button className="rounded-lg bg-brand-600 px-3 text-white hover:bg-brand-700 disabled:opacity-50" disabled={busy || !comment.trim()}>
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </Modal>
  );
}
