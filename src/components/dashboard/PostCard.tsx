"use client";

import { ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { ErrorState } from "@/components/ui/ErrorState";
import { fetchCommentsByPostId } from "@/lib/api/jsonPlaceholder";
import type { AsyncState } from "@/types/api";
import type { Comment, Post } from "@/types/jsonPlaceholder";

export interface PostCardProps {
  readonly post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [commentsState, setCommentsState] = useState<AsyncState<Comment[]>>({
    status: "idle",
  });

  const loadComments = async (): Promise<void> => {
    setCommentsState({ status: "loading" });
    const result = await fetchCommentsByPostId(post.id);

    if (result.ok) {
      setCommentsState({
        status: "success",
        data: result.data,
        latencyMs: result.latencyMs,
        lastUpdated: result.fetchedAt,
      });
    } else {
      setCommentsState({
        status: "error",
        error: result.error,
      });
    }
  };

  const handleToggleComments = (): void => {
    const nextExpanded = !isExpanded;
    setIsExpanded(nextExpanded);

    if (nextExpanded && commentsState.status === "idle") {
      void loadComments();
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300">
      <div className="flex items-start justify-between gap-3">
        <h4 className="text-sm font-semibold capitalize leading-snug text-slate-900">
          {post.title}
        </h4>
        <Badge tone="neutral" className="shrink-0 font-mono">
          Post #{post.id}
        </Badge>
      </div>

      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
        {post.body}
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
        <span className="font-mono text-xs text-slate-400">
          userId: {post.userId}
        </span>

        <button
          type="button"
          onClick={handleToggleComments}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {commentsState.status === "success"
              ? `Comments (${commentsState.data.length})`
              : "Inspect comments"}
          </span>
          {isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
          {commentsState.status === "loading" && (
            <p className="text-xs text-slate-500">
              Loading comments from{" "}
              <code className="font-mono">/posts/{post.id}/comments</code>...
            </p>
          )}

          {commentsState.status === "error" && (
            <ErrorState
              title="Could not load comments"
              error={commentsState.error}
              onRetry={() => void loadComments()}
              compact
            />
          )}

          {commentsState.status === "success" && (
            <ul className="space-y-2">
              {commentsState.data.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-slate-800">
                      {comment.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {comment.email}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {comment.body}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}
