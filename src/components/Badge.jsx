/**
 * STATUS/PRIORITY BADGE — one component, color decided by a lookup map.
 * Adding a new status = one line here, not a new component.
 */
const STYLES = {
  // project status
  PLANNING: 'bg-slate-100 text-slate-700',
  ACTIVE: 'bg-green-100 text-green-700',
  ON_HOLD: 'bg-amber-100 text-amber-700',
  COMPLETED: 'bg-blue-100 text-blue-700',
  // task status
  BACKLOG: 'bg-slate-100 text-slate-600',
  TODO: 'bg-yellow-100 text-yellow-700',
  IN_PROGRESS: 'bg-brand-100 text-brand-700',
  REVIEW: 'bg-purple-100 text-purple-700',
  // priority
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-amber-100 text-amber-700',
  HIGH: 'bg-red-100 text-red-700',
  // member status / roles
  INVITED: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-brand-100 text-brand-700',
  PROJECT_MANAGER: 'bg-blue-100 text-blue-700',
  TEAM_MEMBER: 'bg-slate-100 text-slate-600',
};

export default function Badge({ value }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[value] || 'bg-slate-100 text-slate-600'}`}>
      {String(value).replace(/_/g, ' ')}
    </span>
  );
}
