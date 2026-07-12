import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';
import FormField from '@/components/FormField';
import { ROLES, ROLE_LABELS } from '@/utils/roles';

/**
 * .refine() = custom cross-field rule: confirm must equal password.
 * `path` tells Zod which field the error message belongs to.
 */
const schema = z
  .object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Enter a valid email'),
    role: z.enum([ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_MEMBER]),
    password: z
      .string()
      .min(8, 'At least 8 characters')
      .regex(/[A-Z]/, 'Needs an uppercase letter')
      .regex(/[0-9]/, 'Needs a number'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });

export default function RegisterPage() {
  const [serverError, setServerError] = useState('');
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: ROLES.TEAM_MEMBER } });

  const onSubmit = async ({ confirm, ...values }) => {
    try {
      setServerError('');
      const data = await authApi.register(values);
      setSession(data); // auto-login after successful registration
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">Create account</h1>

      {serverError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      )}

      <FormField label="Full name" error={errors.name} registration={register('name')} />
      <FormField label="Email" error={errors.email} registration={register('email')} />

      <div>
        <label className="label">Role</label>
        <select className="input" {...register('role')}>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <FormField
        label="Password"
        type="password"
        error={errors.password}
        registration={register('password')}
      />
      <FormField
        label="Confirm password"
        type="password"
        error={errors.confirm}
        registration={register('confirm')}
      />

      <button className="btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account…' : 'Register'}
      </button>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
