import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { orgApi } from '@/api/orgApi';
import { useUiStore } from '@/store/uiStore';
import { THEMES } from '@/utils/themes';
import PageHeader from '@/components/PageHeader';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import RoleGate from '@/components/RoleGate';
import { ROLES } from '@/utils/roles';

/**
 * MODULE 12: SETTINGS.
 * - Organization (branding + timezone): Admin-only, saved via API
 * - Appearance (theme): per-user, client-side (uiStore, persisted)
 * - User settings: profile/password/notifications live on /profile,
 *   linked from here instead of duplicated (one source of truth)
 */
const TIMEZONES = ['Asia/Kolkata', 'UTC', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Asia/Singapore', 'Australia/Sydney'];

export default function SettingsPage() {
  const { data, loading, error, refetch } = useFetch(orgApi.get);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);

  const [form, setForm] = useState({ name: '', description: '', timezone: 'UTC' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (data?.organization) {
      const { name, description, timezone } = data.organization;
      setForm({ name, description: description || '', timezone: timezone || 'UTC' });
    }
  }, [data]);

  const saveOrg = async (e) => {
    e.preventDefault();
    try {
      setBusy(true); setSaveError('');
      await orgApi.update(form);
      setMsg('Organization settings saved');
      setTimeout(() => setMsg(''), 2500);
      refetch();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner label="Loading settings…" />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" />
      {msg && <p className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</p>}
      <ErrorBanner message={saveError} />

      {/* Appearance — every user */}
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold text-slate-700">Theme</h2>
        <p className="mb-4 text-xs text-slate-500">Pick an accent color — applied instantly across the whole app.</p>
        <div className="flex gap-3">
          {Object.entries(THEMES).map(([key, t]) => (
            <button
              key={key}
              onClick={() => setTheme(key)}
              className="flex h-10 w-10 items-center justify-center rounded-full ring-2 ring-offset-2 transition-transform hover:scale-105"
              style={{ backgroundColor: t.swatch, ringColor: theme === key ? t.swatch : 'transparent' }}
              title={t.label}
            >
              {theme === key && <Check size={16} className="text-white" />}
            </button>
          ))}
        </div>
      </section>

      {/* Organization — Admin only */}
      <RoleGate
        allow={[ROLES.ADMIN]}
        fallback={
          <p className="mt-6 rounded-2xl bg-slate-100 p-4 text-sm text-slate-500">
            Organization branding and timezone can only be changed by an Admin.
          </p>
        }
      >
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Organization</h2>
          <form onSubmit={saveOrg} className="space-y-4">
            <div>
              <label className="label" htmlFor="org-name">Organization name</label>
              <input id="org-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
            </div>
            <div>
              <label className="label" htmlFor="org-desc">Description</label>
              <textarea id="org-desc" className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="org-tz">Time zone</label>
              <select id="org-tz" className="input" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
                {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
              </select>
            </div>
            <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save organization settings'}</button>
          </form>
        </section>
      </RoleGate>

      {/* User settings — linked, not duplicated */}
      <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold text-slate-700">Your settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Profile details, password, and notification preferences live on your{' '}
          <Link to="/profile" className="font-medium text-brand-600 hover:underline">profile page</Link>.
        </p>
      </section>
    </div>
  );
}
