import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '@/components/Modal';
import FormField from '@/components/FormField';
import ErrorBanner from '@/components/ErrorBanner';
import { projectsApi } from '@/api/projectsApi';

/**
 * ONE modal handles BOTH create and edit:
 * pass `project` -> edit mode (form pre-filled), omit it -> create mode.
 *
 * Cross-field date rule: endDate must not be before startDate.
 */
const schema = z
  .object({
    name: z.string().min(3, 'At least 3 characters'),
    description: z.string().min(10, 'Describe the project (min 10 chars)'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
    status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: 'End date cannot be before start date',
    path: ['endDate'],
  });

const toInputDate = (iso) => (iso ? iso.slice(0, 10) : ''); // ISO -> yyyy-mm-dd for <input type="date">

export default function ProjectFormModal({ open, onClose, onSaved, project }) {
  const isEdit = Boolean(project);
  const [serverError, setServerError] = useState('');

  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  // When the modal opens, load defaults (edit) or blanks (create).
  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? { ...project, startDate: toInputDate(project.startDate), endDate: toInputDate(project.endDate) }
          : { name: '', description: '', priority: 'MEDIUM', status: 'PLANNING', startDate: '', endDate: '' }
      );
      setServerError('');
    }
  }, [open, isEdit, project, reset]);

  const onSubmit = async (values) => {
    try {
      if (isEdit) await projectsApi.update(project.id, values);
      else await projectsApi.create(values);
      onSaved();
      onClose();
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Edit project' : 'Create project'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <ErrorBanner message={serverError} />
        <FormField label="Name" error={errors.name} registration={register('name')} />
        <div>
          <label className="label" htmlFor="project-description">Description</label>
          <textarea id="project-description" className="input" rows={3} {...register('description')} />
          {errors.description && <p className="error-text">{errors.description.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Priority</label>
            <select className="input" {...register('priority')}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" {...register('status')}>
              <option value="PLANNING">Planning</option>
              <option value="ACTIVE">Active</option>
              <option value="ON_HOLD">On hold</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <FormField label="Start date" type="date" error={errors.startDate} registration={register('startDate')} />
          <FormField label="End date" type="date" error={errors.endDate} registration={register('endDate')} />
        </div>
        <button className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create project'}
        </button>
      </form>
    </Modal>
  );
}
