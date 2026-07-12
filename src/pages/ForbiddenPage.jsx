import { Link } from 'react-router-dom';

/** Shown when a logged-in user opens a page their role doesn't allow. */
export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-center">
      <p className="text-6xl font-black text-slate-300">403</p>
      <h1 className="mt-2 text-xl font-bold text-slate-800">Access denied</h1>
      <p className="mt-1 text-slate-500">Your role doesn&apos;t have permission for that page.</p>
      <Link to="/" className="mt-4 text-brand-600 hover:underline">
        ← Back to dashboard
      </Link>
    </div>
  );
}
