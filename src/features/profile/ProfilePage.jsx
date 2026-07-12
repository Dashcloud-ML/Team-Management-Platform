import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useAuthStore, useUser } from '@/store/authStore';
import { profileApi } from '@/api/profileApi';
import PageHeader from '@/components/PageHeader';
import ErrorBanner from '@/components/ErrorBanner';
import Avatar from '@/components/Avatar';

/**
 * MODULE 8: USER PROFILE — update name, upload avatar, change
 * password, notification preferences.
 *
 * AVATAR UPLOAD: FileReader converts the picked image to a base64
 * data URL which we store as the user's avatar (mock-friendly; a
 * real app uploads to storage and saves the URL).
 *
 * After every successful update we call setUser() so the session
 * copy in Zustand (sidebar name, topbar avatar) updates instantly.
 */
const PREF_LABELS = {
  taskAssigned: 'Task assignments',
  comments: 'New comments',
  dueDates: 'Due date reminders',
  projectUpdates: 'Project updates',
};

export default function ProfilePage() {
  const user = useUser();
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState(user.name);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  const flash = (text) => { setMsg(text); setTimeout(() => setMsg(''), 2500); };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      setBusy(true); setError('');
      const { user: updated } = await profileApi.update({ name });
      setUser(updated);
      flash('Profile updated');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const uploadAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) { setError('Please choose an image under 300 KB'); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setError('');
        const { user: updated } = await profileApi.update({ avatar: reader.result });
        setUser(updated);
        flash('Avatar updated');
      } catch (err) { setError(err.message); }
    };
    reader.readAsDataURL(file); // -> "data:image/png;base64,…"
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirm) { setError('New passwords do not match'); return; }
    if (pwd.newPassword.length < 8) { setError('New password must be at least 8 characters'); return; }
    try {
      setBusy(true); setError('');
      await profileApi.changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      setPwd({ currentPassword: '', newPassword: '', confirm: '' });
      flash('Password changed');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const togglePref = async (key) => {
    try {
      setError('');
      const { user: updated } = await profileApi.updatePrefs({ [key]: !user.prefs?.[key] });
      setUser(updated);
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="My profile" subtitle={user.email} />
      <ErrorBanner message={error} />
      {msg && <p className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{msg}</p>}

      {/* Avatar + name */}
      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center gap-5">
          <div className="relative">
            <Avatar user={user} size="lg" />
            <label className="absolute -bottom-1 -right-1 cursor-pointer rounded-full bg-brand-600 p-1.5 text-white hover:bg-brand-700" title="Upload picture">
              <Camera size={14} />
              <input type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
            </label>
          </div>
          <form onSubmit={saveProfile} className="flex flex-1 items-end gap-3">
            <div className="flex-1">
              <label className="label">Full name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
            </div>
            <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50" disabled={busy}>
              Save
            </button>
          </form>
        </div>
      </section>

      {/* Change password */}
      <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">Change password</h2>
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="label">Current password</label>
            <input type="password" className="input" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">New password</label>
              <input type="password" className="input" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} required />
            </div>
            <div>
              <label className="label">Confirm new password</label>
              <input type="password" className="input" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} required />
            </div>
          </div>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
        </form>
      </section>

      {/* Notification preferences */}
      <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-1 text-sm font-semibold text-slate-700">Notification preferences</h2>
        <p className="mb-4 text-xs text-slate-500">Turn a type off and the app stops creating those notifications for you.</p>
        <ul className="space-y-3">
          {Object.entries(PREF_LABELS).map(([key, label]) => (
            <li key={key} className="flex items-center justify-between">
              <span className="text-sm text-slate-700">{label}</span>
              <button
                onClick={() => togglePref(key)}
                className={`h-6 w-11 rounded-full p-0.5 transition-colors ${user.prefs?.[key] !== false ? 'bg-brand-600' : 'bg-slate-300'}`}
                role="switch"
                aria-checked={user.prefs?.[key] !== false}
              >
                <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${user.prefs?.[key] !== false ? 'translate-x-5' : ''}`} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
