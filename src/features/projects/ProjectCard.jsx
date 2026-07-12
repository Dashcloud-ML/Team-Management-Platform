import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';
import Badge from '@/components/Badge';
import RoleGate from '@/components/RoleGate';
import { ROLES } from '@/utils/roles';
import { formatDate } from '@/utils/format';

/**
 * One project = one card. Manage actions are role-gated.
 * memo() = MEMOIZATION requirement: when the parent re-renders (e.g.
 * a modal opens), cards whose props are unchanged skip re-rendering.
 */
function ProjectCard({ project, onEdit, onArchive, onDelete }) {
  const pct = project.taskCount ? Math.round((project.completedCount / project.taskCount) * 100) : 0;

  return (
    <div className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-2">
        <Link to={`/projects/${project.id}`} className="font-semibold text-slate-800 hover:text-brand-600">
          {project.name}
        </Link>
        <Badge value={project.priority} />
      </div>

      <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{project.description}</p>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Badge value={project.status} />
        <span>{formatDate(project.startDate)} → {formatDate(project.endDate)}</span>
      </div>

      {/* Progress bar */}
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-xs text-slate-500">
          <span>{project.completedCount}/{project.taskCount} tasks</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100">
          <div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Admin + PM actions */}
      <RoleGate allow={[ROLES.ADMIN, ROLES.PROJECT_MANAGER]}>
        <div className="mt-4 flex gap-1 border-t border-slate-100 pt-3">
          <button onClick={() => onEdit(project)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" title="Edit">
            <Pencil size={15} />
          </button>
          <button onClick={() => onArchive(project)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" title={project.archived ? 'Restore' : 'Archive'}>
            {project.archived ? <ArchiveRestore size={15} /> : <Archive size={15} />}
          </button>
          <button onClick={() => onDelete(project)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" title="Delete">
            <Trash2 size={15} />
          </button>
        </div>
      </RoleGate>
    </div>
  );
}

export default memo(ProjectCard);
