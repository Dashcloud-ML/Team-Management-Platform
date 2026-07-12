import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '@/api/authApi';
import { useAuthStore } from '@/store/authStore';
import FormField from '@/components/FormField';

/**
 * LOGIN FLOW:
 * 1. Zod schema declares the rules for valid input.
 * 2. React Hook Form validates against it as the user types/submits.
 * 3. On submit -> authApi.login -> mock API verifies -> returns {user, token}.
 * 4. We save the session in Zustand (persisted) and redirect.
 */
const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const [serverError, setServerError] = useState('');
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  // If ProtectedRoute bounced them here, send them back after login
  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      setServerError('');
      const data = await authApi.login(values);
      setSession(data);
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(err.message); // normalized by the axios interceptor
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">Log in</h1>

      {serverError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      )}

      <FormField label="Email" error={errors.email} registration={register('email')} />
      <FormField
        label="Password"
        type="password"
        error={errors.password}
        registration={register('password')}
      />

      <div className="text-right">
        <Link to="/forgot-password" className="text-sm text-brand-600 hover:underline">
          Forgot password?
        </Link>
      </div>

      <button className="btn-primary" disabled={isSubmitting}>
        {isSubmitting ? 'Logging in…' : 'Log in'}
      </button>

      <p className="text-center text-sm text-slate-500">
        No account?{' '}
        <Link to="/register" className="text-brand-600 hover:underline">
          Register
        </Link>
      </p>
    </form>
  );
}
