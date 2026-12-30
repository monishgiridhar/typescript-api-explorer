"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPostsByUserId } from "@/lib/api/jsonPlaceholder";
import type { AsyncState } from "@/types/api";
import type { Post, UserId } from "@/types/jsonPlaceholder";

export interface UseUserPostsReturn {
  readonly state: AsyncState<Post[]>;
  readonly refresh: () => Promise<void>;
}

/**
 * Fetches posts for the currently selected user.
 * Automatically aborts in-flight requests if the user switches selection rapidly.
 */
export function useUserPosts(userId: UserId | null): UseUserPostsReturn {
  const [state, setState] = useState<AsyncState<Post[]>>({ status: "idle" });
  const abortControllerRef = useRef<AbortController | null>(null);

  const loadPosts = useCallback(async (targetUserId: UserId): Promise<void> => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setState({ status: "loading" });

    const result = await fetchPostsByUserId(targetUserId, controller.signal);

    if (!result.ok && result.error.kind === "abort") {
      return;
    }

    if (result.ok) {
      setState({
        status: "success",
        data: result.data,
        latencyMs: result.latencyMs,
        lastUpdated: result.fetchedAt,
      });
    } else {
      setState({
        status: "error",
        error: result.error,
      });
    }
  }, []);

  useEffect(() => {
    if (userId === null) {
      abortControllerRef.current?.abort();
      setState({ status: "idle" });
      return;
    }

    void loadPosts(userId);

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [userId, loadPosts]);

  const refresh = useCallback(async (): Promise<void> => {
    if (userId !== null) {
      await loadPosts(userId);
    }
  }, [userId, loadPosts]);

  return { state, refresh };
}
