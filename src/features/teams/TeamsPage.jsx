import { useState } from 'react';
import { Plus, Trash2, UserMinus, UserPlus } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { teamsApi } from '@/api/teamsApi';
import { usersApi } from '@/api/usersApi';
import PageHeader from '@/components/PageHeader';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import EmptyState from '@/components/EmptyState';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import RoleGate from '@/components/RoleGate';
import Avatar from '@/components/Avatar';
import { ROLES } from '@/utils/roles';

/**
 * MODULE 7: TEAM MANAGEMENT — list, create, add/remove members,
 * performance overview (completed/total tasks computed by the API).
 */
export default function TeamsPage() {
  const { data, loading, error, refetch } = useFetch(teamsApi.list);
  const { data: usersData } = useFetch(usersApi.list);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const teams = data?.teams || [];
  const users = usersData?.users || [];

  const createTeam = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      await teamsApi.create(form);
      setCreateOpen(false);
      setForm({ name: '', description: '' });
      refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const addMember = async (team, userId) => {
    if (!userId) return;
    try {
      await teamsApi.addMember(team.id, Number(userId));
      refetch();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const removeMember = async (team, userId) => {
    try {
      await teamsApi.removeMember(team.id, userId);
      refetch();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const confirmDelete = async () => {
    try {
      setBusy(true);
      await teamsApi.remove(deleting.id);
      setDeleting(null);
      refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner label="Loading teams…" />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div>
      <PageHeader
        title="Teams"
        subtitle={`${teams.length} team${teams.length === 1 ? '' : 's'}`}
        action={
          <RoleGate allow={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
            <button onClick={() => setCreateOpen(true)} className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              <Plus size={16} /> New team
            </button>
          </RoleGate>
        }
      />

      <ErrorBanner message={actionError} />

      {teams.length === 0 ? (
        <EmptyState title="No teams yet" hint="Create a team and add members to it." />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {teams.map((team) => {
            const memberIds = team.members.map((m) => m.id);
            const available = users.filter((u) => !memberIds.includes(u.id));
            const pct = team.stats.total ? Math.round((team.stats.completed / team.stats.total) * 100) : 0;
            return (
              <div key={team.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold text-slate-800">{team.name}</h2>
                    <p className="text-sm text-slate-500">{team.description}</p>
                  </div>
                  <RoleGate allow={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
                    <button onClick={() => setDeleting(team)} className="rounded-lg p-2 text-red-400 hover:bg-red-50" title="Delete team">
                      <Trash2 size={15} />
                    </button>
                  </RoleGate>
                </div>

                {/* Performance overview */}
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>{team.stats.completed}/{team.stats.total} tasks completed</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100">
                    <div className="h-1.5 rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {/* Members */}
                <ul className="mt-4 space-y-2">
                  {team.members.map((m) => (
                    <li key={m.id} className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm text-slate-700">
                        <Avatar user={m} size="sm" /> {m.name}
                      </span>
                      <RoleGate allow={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
                        <button onClick={() => removeMember(team, m.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500" title="Remove from team">
                          <UserMinus size={14} />
                        </button>
                      </RoleGate>
                    </li>
                  ))}
                  {team.members.length === 0 && <li className="text-xs text-slate-400">No members yet.</li>}
                </ul>

                {/* Add member */}
                <RoleGate allow={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
                  {available.length > 0 && (
                    <div className="mt-4 flex items-center gap-2">
                      <UserPlus size={15} className="text-slate-400" />
                      <select className="input py-1.5" defaultValue="" onChange={(e) => { addMember(team, e.target.value); e.target.value = ''; }}>
                        <option value="" disabled>Add a member…</option>
                        {available.map((u) => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </RoleGate>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New team">
        <form onSubmit={createTeam} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <button className="btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create team'}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        busy={busy}
        title="Delete team"
        message={`Delete "${deleting?.name}"? Members are not deleted, only the team.`}
      />
    </div>
  );
}
