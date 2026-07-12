import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { notificationsApi } from '@/api/notificationsApi';
import { useFetch } from '@/hooks/useFetch';
import { timeAgo } from '@/utils/format';

/**
 * MODULE 9 UI: bell with unread badge + dropdown panel.
 * - click outside closes the panel (document listener + ref)
 * - clicking an unread item marks it read; "Mark all as read" too
 */
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const { data, refetch } = useFetch(notificationsApi.list);

  // Close when clicking anywhere outside the panel
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const unread = data?.unread || 0;

  const openPanel = () => {
    setOpen((o) => !o);
    refetch(); // fresh notifications every time the panel opens
  };

  const markRead = async (n) => {
    if (!n.read) {
      await notificationsApi.markRead(n.id);
      refetch();
    }
  };

  const markAll = async () => {
    await notificationsApi.markAllRead();
    refetch();
  };

  return (
    <div className="relative" ref={panelRef}>
      <button onClick={openPanel} className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100" title="Notifications">
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl bg-white p-3 shadow-lg ring-1 ring-slate-200">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-sm font-semibold text-slate-700">Notifications</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-xs font-medium text-brand-600 hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-80 space-y-1 overflow-y-auto">
            {(data?.notifications || []).length === 0 && (
              <li className="py-6 text-center text-sm text-slate-400">You're all caught up 🎉</li>
            )}
            {(data?.notifications || []).map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => markRead(n)}
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-50 ${n.read ? 'text-slate-500' : 'bg-brand-50/60 font-medium text-slate-800'}`}
                >
                  {n.message}
                  <span className="mt-0.5 block text-xs font-normal text-slate-400">{timeAgo(n.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
