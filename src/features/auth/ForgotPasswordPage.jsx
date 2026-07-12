import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '@/api/authApi';
import FormField from '@/components/FormField';

const schema = z.object({ email: z.string().email('Enter a valid email') });

export default function ForgotPasswordPage() {
  const [result, setResult] = useState(null); // { message, demoToken }
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      setServerError('');
      setResult(await authApi.forgotPassword(values));
    } catch (err) {
      setServerError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">Forgot password</h1>
      <p className="text-sm text-slate-500">
        Enter your email and we&apos;ll send you a reset link.
      </p>

      {serverError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      )}

      {result ? (
        <div className="rounded-lg bg-green-50 px-3 py-3 text-sm text-green-800">
          <p>{result.message}</p>
          {/* A real backend emails this. The mock shows it so the flow is testable. */}
          <p className="mt-2">
            Demo reset token: <code className="font-mono font-bold">{result.demoToken}</code>
          </p>
          <Link to="/reset-password" className="mt-2 inline-block font-semibold underline">
            Go to reset page →
          </Link>
        </div>
      ) : (
        <>
          <FormField label="Email" error={errors.email} registration={register('email')} />
          <button className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send reset link'}
          </button>
        </>
      )}

      <p className="text-center text-sm text-slate-500">
        <Link to="/login" className="text-brand-600 hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  );
}
