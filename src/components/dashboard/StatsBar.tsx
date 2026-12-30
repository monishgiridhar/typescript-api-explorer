import { Activity, FileText, Filter, Users } from "lucide-react";
import type { ReactNode } from "react";

export interface StatsBarProps {
  readonly totalUsers: number;
  readonly visibleUsers: number;
  readonly selectedUserPostsCount: number | null;
  readonly latencyMs: number | null;
}

interface MetricCardProps {
  readonly label: string;
  readonly value: string;
  readonly hint: string;
  readonly icon: ReactNode;
}

function MetricCard({ label, value, hint, icon }: MetricCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className="text-slate-400" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <span className="font-mono text-xl font-semibold tracking-tight text-slate-900">
          {value}
        </span>
        <span className="truncate text-xs text-slate-500">{hint}</span>
      </div>
    </div>
  );
}

export function StatsBar({
  totalUsers,
  visibleUsers,
  selectedUserPostsCount,
  latencyMs,
}: StatsBarProps) {
  return (
    <section
      aria-label="API summary metrics"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <MetricCard
        label="Total Users"
        value={String(totalUsers)}
        hint="GET /users"
        icon={<Users className="h-4 w-4" />}
      />
      <MetricCard
        label="Matching Users"
        value={String(visibleUsers)}
        hint={visibleUsers === totalUsers ? "All records" : "Filtered"}
        icon={<Filter className="h-4 w-4" />}
      />
      <MetricCard
        label="Selected User Posts"
        value={
          selectedUserPostsCount === null ? "—" : String(selectedUserPostsCount)
        }
        hint="GET /posts?userId"
        icon={<FileText className="h-4 w-4" />}
      />
      <MetricCard
        label="API Latency"
        value={latencyMs === null ? "—" : `${latencyMs} ms`}
        hint="Last response"
        icon={<Activity className="h-4 w-4" />}
      />
    </section>
  );
}
