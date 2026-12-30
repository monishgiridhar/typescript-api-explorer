import { Database, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatTimestamp } from "@/lib/utils/userFilters";

export interface HeaderProps {
  readonly isRefreshing: boolean;
  readonly isLoading: boolean;
  readonly hasError: boolean;
  readonly lastUpdated?: string;
  readonly onRefresh: () => void;
}

export function Header({
  isRefreshing,
  isLoading,
  hasError,
  lastUpdated,
  onRefresh,
}: HeaderProps) {
  const statusTone = hasError ? "danger" : isLoading ? "warning" : "success";
  const statusLabel = hasError
    ? "Connection issue"
    : isLoading
      ? "Fetching"
      : "Connected";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Database className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                TypeScript API Explorer
              </h1>
              <Badge tone={statusTone}>{statusLabel}</Badge>
            </div>
            <p className="font-mono text-xs text-slate-500">
              https://jsonplaceholder.typicode.com
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="hidden text-xs text-slate-500 sm:inline">
              Synced{" "}
              <time
                dateTime={lastUpdated}
                className="font-mono font-medium text-slate-700"
              >
                {formatTimestamp(lastUpdated)}
              </time>
            </span>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={onRefresh}
            isLoading={isRefreshing || isLoading}
            aria-label="Refresh users and posts from API"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                isRefreshing || isLoading ? "animate-spin" : ""
              }`}
              aria-hidden="true"
            />
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>
    </header>
  );
}
