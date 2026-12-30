import {
  Building2,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
} from "lucide-react";
import { PostCard } from "@/components/dashboard/PostCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { getUserInitials, normalizeWebsiteUrl } from "@/lib/utils/userFilters";
import type { AsyncState } from "@/types/api";
import type { Post, User } from "@/types/jsonPlaceholder";

export interface UserPostsPanelProps {
  readonly user: User | null;
  readonly postsState: AsyncState<Post[]>;
  readonly onRefreshPosts: () => void;
}

export function UserPostsPanel({
  user,
  postsState,
  onRefreshPosts,
}: UserPostsPanelProps) {
  if (!user) {
    return (
      <aside className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-3 text-sm font-semibold text-slate-900">
          Select a user to inspect their posts
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Choose any user card on the left to fetch their posts from{" "}
          <code className="font-mono text-slate-700">/posts?userId=id</code>.
        </p>
      </aside>
    );
  }

  const isLoadingPosts = postsState.status === "loading";

  return (
    <aside
      aria-label={`Posts by ${user.name}`}
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      {/* Selected user profile header */}
      <div className="border-b border-slate-100 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-mono text-sm font-semibold text-white">
              {getUserInitials(user.name)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900">
                {user.name}
              </h2>
              <p className="font-mono text-xs text-slate-500">
                @{user.username} · ID #{user.id}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onRefreshPosts}
            isLoading={isLoadingPosts}
            aria-label={`Refresh posts for ${user.name}`}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoadingPosts ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Reload
          </Button>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <dt className="sr-only">Email</dt>
            <dd className="truncate">{user.email}</dd>
          </div>
          {user.phone && (
            <div className="flex items-center gap-2">
              <Phone
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <dt className="sr-only">Phone</dt>
              <dd className="truncate">{user.phone}</dd>
            </div>
          )}
          <div className="flex items-center gap-2">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <dt className="sr-only">Address</dt>
            <dd className="truncate">
              {user.address.city}, {user.address.zipcode}
            </dd>
          </div>
          {user.website && (
            <div className="flex items-center gap-2">
              <Globe
                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <dt className="sr-only">Website</dt>
              <dd className="truncate">
                <a
                  href={normalizeWebsiteUrl(user.website)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 underline-offset-2 hover:text-slate-900 hover:underline"
                >
                  {user.website}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </dd>
            </div>
          )}
        </dl>

        {user.company && (
          <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-slate-800">
              <Building2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {user.company.name}
            </div>
            <p className="mt-0.5 text-slate-500">
              &ldquo;{user.company.catchPhrase}&rdquo;
            </p>
          </div>
        )}
      </div>

      {/* Posts section header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-slate-900">Posts</h3>
          {postsState.status === "success" && (
            <Badge tone="info">{postsState.data.length} items</Badge>
          )}
        </div>
        <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
          GET /posts?userId={user.id}
        </code>
      </div>

      {/* Posts state handling */}
      {postsState.status === "loading" && (
        <LoadingSkeleton variant="post-card" count={3} />
      )}

      {postsState.status === "error" && (
        <ErrorState
          title="Failed to load user posts"
          error={postsState.error}
          onRetry={onRefreshPosts}
          compact
        />
      )}

      {postsState.status === "success" && postsState.data.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
          No posts found for this user.
        </p>
      )}

      {postsState.status === "success" && postsState.data.length > 0 && (
        <div className="space-y-3 lg:max-h-[640px] lg:overflow-y-auto lg:pr-1">
          {postsState.data.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </aside>
  );
}
