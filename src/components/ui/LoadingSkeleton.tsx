export interface LoadingSkeletonProps {
  readonly count?: number;
  readonly variant: "user-card" | "post-card";
}

export function LoadingSkeleton({
  count = 4,
  variant,
}: LoadingSkeletonProps) {
  const items = Array.from({ length: count }, (_, index) => index);

  if (variant === "user-card") {
    return (
      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        aria-label="Loading users"
        role="status"
      >
        {items.map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 shrink-0 rounded-lg bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-3 w-1/3 rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
              <div className="h-3 w-5/6 rounded bg-slate-100" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="space-y-3"
      aria-label="Loading posts"
      role="status"
    >
      {items.map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-4 w-3/4 rounded bg-slate-200" />
            <div className="h-5 w-12 rounded bg-slate-100" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-5/6 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
