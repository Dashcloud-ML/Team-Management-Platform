import { Outlet } from 'react-router-dom';
import { KanbanSquare } from 'lucide-react';

/** Centered card layout shared by login / register / forgot / reset pages. */
export default function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <KanbanSquare className="h-8 w-8 text-brand-600" />
          <span className="text-2xl font-bold text-slate-800">TaskFlow</span>
        </div>
        <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <Outlet /> {/* the current auth page renders here */}
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">
          Demo accounts: admin@taskflow.dev / Admin@123 · pm@taskflow.dev / Manager@123
        </p>
      </div>
    </div>
  );
}
