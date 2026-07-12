import { timeAgo } from '@/utils/format';
import { FolderPlus, UserPlus, RefreshCw, Trash2, Shield, Activity } from 'lucide-react';

/** Map activity type -> icon. Unknown types fall back gracefully. */
const ICONS = {
  PROJECT_CREATED: FolderPlus,
  PROJECT_UPDATED: RefreshCw,
  PROJECT_DELETED: Trash2,
  TASK_ASSIGNED: UserPlus,
  STATUS_CHANGED: RefreshCw,
  MEMBER_INVITED: UserPlus,
  MEMBER_REMOVED: Trash2,
  ROLE_CHANGED: Shield,
};

export default function ActivityFeed({ activities }) {
  if (!activities?.length) {
    return <p className="py-8 text-center text-sm text-slate-400">No activity yet.</p>;
  }
  return (
    <ul className="space-y-4">
      {activities.map((a) => {
        const Icon = ICONS[a.type] || Activity;
        return (
          <li key={a.id} className="flex items-start gap-3">
            <span className="mt-0.5 rounded-lg bg-slate-100 p-1.5 text-slate-500">
              <Icon size={14} />
            </span>
            <div>
              <p className="text-sm text-slate-700">{a.message}</p>
              <p className="text-xs text-slate-400">{timeAgo(a.createdAt)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
