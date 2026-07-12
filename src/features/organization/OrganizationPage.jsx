import { useState } from 'react';
import { UserPlus, Trash2, Pencil } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { orgApi } from '@/api/orgApi';
import { useUser } from '@/store/authStore';
import { ROLES, ROLE_LABELS } from '@/utils/roles';
import PageHeader from '@/components/PageHeader';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import Badge from '@/components/Badge';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import InviteMemberModal from './InviteMemberModal';

/**
 * MODULE 3: ORGANIZATION MANAGEMENT (Admin only — enforced by the
 * route, the hidden sidebar link, AND the API itself).
 * Create/edit org · invite members · remove members · assign roles.
 */
export default function OrganizationPage() {
  const me = useUser();
  const { data, loading, error, refetch } = useFetch(orgApi.get);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState(null); // member pending removal
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  // Edit-org form state (small form -> controlled inputs are fine;
  // big forms use React Hook Form)
  const [orgForm, setOrgForm] = useState({ name: '', description: '' });
  const openEdit = () => {
    setOrgForm({ name: data.organization.name, description: data.organization.description });
    setEditOpen(true);
  };

  const saveOrg = async (e) => {
    e.preventDefault();
    try {
      setBusy(true);
      await orgApi.update(orgForm);
      setEditOpen(false);
      refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmRemove = async () => {
    try {
      setBusy(true);
      await orgApi.removeMember(removeTarget.id);
      setRemoveTarget(null);
      refetch();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const changeRole = async (member, role) => {
    try {
      setActionError('');
      await orgApi.changeRole(member.id, role);
      refetch();
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) return <Spinner label="Loading organization…" />;
  if (error) return <ErrorBanner message={error} />;

  const { organization, members } = data;

  return (
    <div>
      <PageHeader
        title={organization.name}
        subtitle={organization.description}
        action={
          <div className="flex gap-2">
            <button onClick={openEdit} className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <Pencil size={16} /> Edit
            </button>
            <button onClick={() => setInviteOpen(true)} className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              <UserPlus size={16} /> Invite member
            </button>
          </div>
        }
      />

      <ErrorBanner message={actionError} />

      {/* Members table */}
      <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.map((m) => (
              <tr key={m.id}>
                <td className="px-5 py-3">
                  <p className="font-medium text-slate-800">{m.name} {m.id === me.id && <span className="text-xs text-slate-400">(you)</span>}</p>
                  <p className="text-xs text-slate-500">{m.email}</p>
                </td>
                <td className="px-5 py-3"><Badge value={m.status} /></td>
                <td className="px-5 py-3">
                  {/* Assign Roles: a select per row. Disabled for yourself. */}
                  <select
                    className="input max-w-[180px] py-1.5"
                    value={m.role}
                    disabled={m.id === me.id}
                    onChange={(e) => changeRole(m, e.target.value)}
                  >
                    {Object.values(ROLES).map((r) => (
                      <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                    ))}
                  </select>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => setRemoveTarget(m)}
                    disabled={m.id === me.id}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-30"
                    title="Remove member"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} onInvited={refetch} />

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit organization">
        <form onSubmit={saveOrg} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input" value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={orgForm.description} onChange={(e) => setOrgForm({ ...orgForm, description: e.target.value })} />
          </div>
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={confirmRemove}
        busy={busy}
        title="Remove member"
        message={`Remove ${removeTarget?.name} from the organization? They will lose access immediately.`}
        confirmLabel="Remove"
      />
    </div>
  );
}
