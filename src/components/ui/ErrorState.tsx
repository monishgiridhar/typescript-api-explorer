import { AlertCircle, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { ApiErrorDetails } from "@/types/api";

export interface ErrorStateProps {
  readonly title: string;
  readonly error: ApiErrorDetails;
  readonly onRetry?: () => void;
  readonly compact?: boolean;
}

export function ErrorState({
  title,
  error,
  onRetry,
  compact = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`rounded-xl border border-rose-200 bg-rose-50/60 ${
        compact ? "p-4" : "p-6"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <Badge tone="danger">{error.kind.toUpperCase()}</Badge>
            {error.statusCode !== undefined && (
              <Badge tone="danger">HTTP {error.statusCode}</Badge>
            )}
          </div>
          <p className="text-sm text-slate-700">{error.message}</p>
          {error.endpoint && (
            <p className="truncate font-mono text-xs text-slate-500">
              GET {error.endpoint}
            </p>
          )}
          {onRetry && (
            <div className="pt-1">
              <Button variant="secondary" size="sm" onClick={onRetry}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry request
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
