import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '@/components/Modal';
import FormField from '@/components/FormField';
import ErrorBanner from '@/components/ErrorBanner';
import { tasksApi } from '@/api/tasksApi';
import { useFetch } from '@/hooks/useFetch';
import { usersApi } from '@/api/usersApi';
import { TASK_STATUSES } from '@/utils/taskStatus';

/**
 * MODULE 5: create/edit task — title, description, assignee (fetched
 * user list), due date, status. Same create-or-edit pattern as
 * ProjectFormModal: `task` prop present = edit mode.
 */
const schema = z.object({
  title: z.string().min(3, 'At least 3 characters'),
  description: z.string().optional(),
  status: z.enum(TASK_STATUSES),
  assigneeId: z.string().optional(), // "" = unassigned
  dueDate: z.string().optional(),
});

export default function TaskFormModal({ open, onClose, onSaved, projectId, task }) {
  const isEdit = Boolean(task);
  const [serverError, setServerError] = useState('');
  const { data: usersData } = useFetch(usersApi.list); // assignee dropdown

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? { title: task.title, description: task.description || '', status: task.status, assigneeId: task.assigneeId ? String(task.assigneeId) : '', dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' }
          : { title: '', description: '', status: 'BACKLOG', assigneeId: '', dueDate: '' }
      );
      setServerError('');
    }
  }, [open, isEdit, task, reset]);

  const onSubmit = async (values) => {
    const payload = { ...values, projectId: Number(projectId), assigneeId: values.assigneeId || null, dueDate: values.dueDate || null };
    try {
      if (isEdit) await tasksApi.update(task.id, payload);
      else await tasksApi.create(payload);
      onSaved();
      onClose();
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit task' : 'New task'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <ErrorBanner message={serverError} />
        <FormField label="Title" error={errors.title} registration={register('title')} />
        <div>
          <label className="label">Description</label>
          <textarea className="input" rows={3} {...register('description')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Assignee</label>
            <select className="input" {...register('assigneeId')}>
              <option value="">Unassigned</option>
              {(usersData?.users || []).map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        </div>
        <FormField label="Due date" type="date" error={errors.dueDate} registration={register('dueDate')} />
        <button className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
        </button>
      </form>
    </Modal>
  );
}
