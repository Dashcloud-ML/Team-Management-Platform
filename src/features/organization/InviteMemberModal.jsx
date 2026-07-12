import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '@/components/Modal';
import FormField from '@/components/FormField';
import ErrorBanner from '@/components/ErrorBanner';
import { orgApi } from '@/api/orgApi';
import { ROLES, ROLE_LABELS } from '@/utils/roles';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  role: z.enum([ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_MEMBER]),
});

/** Invite flow: validate -> POST /organization/invite -> parent refetches. */
export default function InviteMemberModal({ open, onClose, onInvited }) {
  const [serverError, setServerError] = useState('');
  const {
    register, handleSubmit, reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: ROLES.TEAM_MEMBER } });

  const close = () => { reset(); setServerError(''); onClose(); };

  const onSubmit = async (values) => {
    try {
      setServerError('');
      await orgApi.invite(values);
      onInvited(); // tell the parent to refetch the member list
      close();
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <Modal open={open} onClose={close} title="Invite member">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <ErrorBanner message={serverError} />
        <FormField label="Full name" error={errors.name} registration={register('name')} />
        <FormField label="Email" error={errors.email} registration={register('email')} />
        <div>
          <label className="label">Role</label>
          <select className="input" {...register('role')}>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <button className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Inviting…' : 'Send invite'}
        </button>
      </form>
    </Modal>
  );
}
