import { FolderKanban, PlayCircle, Users, CheckCircle2, Clock } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { dashboardApi } from '@/api/dashboardApi';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import PageHeader from '@/components/PageHeader';
import StatCard from './StatCard';
import ActivityFeed from './ActivityFeed';
import { TaskStatusChart, ProjectProgressChart, TeamProductivityChart } from './DashboardCharts';

/**
 * MODULE 2: DASHBOARD — stats, activity feed, three charts.
 * Three independent fetches; each section shows its own loading state
 * so fast data isn't blocked by slow data.
 */
export default function DashboardPage() {
  const stats = useFetch(dashboardApi.stats);
  const charts = useFetch(dashboardApi.charts);
  const feed = useFetch(dashboardApi.activities);

  const cards = stats.data && [
    { icon: FolderKanban, label: 'Total Projects', value: stats.data.totalProjects, tint: 'bg-brand-100 text-brand-700' },
    { icon: PlayCircle, label: 'Active Projects', value: stats.data.activeProjects, tint: 'bg-green-100 text-green-700' },
    { icon: Users, label: 'Total Users', value: stats.data.totalUsers, tint: 'bg-purple-100 text-purple-700' },
    { icon: CheckCircle2, label: 'Completed Tasks', value: stats.data.completedTasks, tint: 'bg-blue-100 text-blue-700' },
    { icon: Clock, label: 'Pending Tasks', value: stats.data.pendingTasks, tint: 'bg-amber-100 text-amber-700' },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your organization's work" />
      <ErrorBanner message={stats.error || charts.error || feed.error} />

      {/* Stat cards */}
      {stats.loading ? (
        <Spinner label="Loading stats…" />
      ) : (
        cards && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((c) => (
              <StatCard key={c.label} {...c} />
            ))}
          </div>
        )
      )}

      {/* Charts + activity feed */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {charts.loading ? (
            <Spinner label="Loading charts…" />
          ) : (
            charts.data && (
              <>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <TaskStatusChart data={charts.data.taskStatus} />
                  <ProjectProgressChart data={charts.data.projectProgress} />
                </div>
                <TeamProductivityChart data={charts.data.teamProductivity} />
              </>
            )
          )}
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-sm font-semibold text-slate-700">Recent Activity</h2>
          {feed.loading ? <Spinner label="Loading activity…" /> : <ActivityFeed activities={feed.data?.activities} />}
        </div>
      </div>
    </div>
  );
}
