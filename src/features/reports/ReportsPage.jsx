import { FileDown, FileText } from 'lucide-react';
import { useFetch } from '@/hooks/useFetch';
import { reportsApi } from '@/api/reportsApi';
import PageHeader from '@/components/PageHeader';
import Spinner from '@/components/Spinner';
import ErrorBanner from '@/components/ErrorBanner';
import Badge from '@/components/Badge';
import { exportCsv } from '@/utils/exportCsv';
import { exportPdf } from '@/utils/exportPdf';

/**
 * MODULE 10: REPORTING & ANALYTICS — two reports, each exportable
 * to CSV and PDF. Note how the export functions receive plain
 * headers+rows: the SAME data feeds the table, the CSV and the PDF.
 */
const ExportButtons = ({ onCsv, onPdf }) => (
  <div className="flex gap-2">
    <button onClick={onCsv} className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
      <FileDown size={14} /> CSV
    </button>
    <button onClick={onPdf} className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
      <FileText size={14} /> PDF
    </button>
  </div>
);

export default function ReportsPage() {
  const { data, loading, error } = useFetch(reportsApi.get);

  if (loading) return <Spinner label="Building reports…" />;
  if (error) return <ErrorBanner message={error} />;

  const { projectReport, teamReport } = data;

  const projectHeaders = ['Project', 'Status', 'Completion %', 'Completed', 'Pending'];
  const projectRows = projectReport.map((r) => [r.project, r.status, r.completion, r.completed, r.pending]);

  const teamHeaders = ['Member', 'Role', 'Assigned', 'Completed', 'Productivity %'];
  const teamRows = teamReport.map((r) => [r.member, r.role, r.assigned, r.completed, r.productivity]);

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Exportable snapshots of project and team performance" />

      {/* Project report */}
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Project report</h2>
          <ExportButtons
            onCsv={() => exportCsv('project-report.csv', projectHeaders, projectRows)}
            onPdf={() => exportPdf('project-report.pdf', 'Project Report', projectHeaders, projectRows)}
          />
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="pb-2">Project</th><th className="pb-2">Status</th>
              <th className="pb-2">Completion</th><th className="pb-2">Completed</th><th className="pb-2">Pending</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projectReport.map((r) => (
              <tr key={r.project}>
                <td className="py-2.5 font-medium text-slate-800">{r.project}</td>
                <td className="py-2.5"><Badge value={r.status} /></td>
                <td className="py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-24 rounded-full bg-slate-100">
                      <div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${r.completion}%` }} />
                    </div>
                    <span className="text-xs text-slate-500">{r.completion}%</span>
                  </div>
                </td>
                <td className="py-2.5 text-slate-600">{r.completed}</td>
                <td className="py-2.5 text-slate-600">{r.pending}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Team report */}
      <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Team report</h2>
          <ExportButtons
            onCsv={() => exportCsv('team-report.csv', teamHeaders, teamRows)}
            onPdf={() => exportPdf('team-report.pdf', 'Team Report', teamHeaders, teamRows)}
          />
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="pb-2">Member</th><th className="pb-2">Role</th>
              <th className="pb-2">Assigned</th><th className="pb-2">Completed</th><th className="pb-2">Productivity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {teamReport.map((r) => (
              <tr key={r.member}>
                <td className="py-2.5 font-medium text-slate-800">{r.member}</td>
                <td className="py-2.5"><Badge value={r.role} /></td>
                <td className="py-2.5 text-slate-600">{r.assigned}</td>
                <td className="py-2.5 text-slate-600">{r.completed}</td>
                <td className="py-2.5 text-slate-600">{r.productivity}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
