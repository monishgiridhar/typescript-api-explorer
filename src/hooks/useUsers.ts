"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchUsers } from "@/lib/api/jsonPlaceholder";
import type { AsyncState } from "@/types/api";
import type { User } from "@/types/jsonPlaceholder";

export interface UseUsersReturn {
  readonly state: AsyncState<User[]>;
  readonly isRefreshing: boolean;
  readonly refresh: () => Promise<void>;
}

/**
 * Type-safe hook that fetches and manages the JSONPlaceholder users list.
 * Supports cancellation via AbortController to avoid stale state updates.
 */
export function useUsers(): UseUsersReturn {
  const [state, setState] = useState<AsyncState<User[]>>({ status: "loading" });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const latestDataRef = useRef<User[] | undefined>(undefined);

  const loadUsers = useCallback(async (isManualRefresh: boolean): Promise<void> => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (isManualRefresh && latestDataRef.current) {
      setIsRefreshing(true);
    } else {
      setState({
        status: "loading",
        previousData: latestDataRef.current,
      });
    }

    const result = await fetchUsers(controller.signal);

    // Ignore aborted requests because a newer fetch has superseded them.
    if (!result.ok && result.error.kind === "abort") {
      return;
    }

    setIsRefreshing(false);

    if (result.ok) {
      latestDataRef.current = result.data;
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
        previousData: latestDataRef.current,
      });
    }
  }, []);

  useEffect(() => {
    void loadUsers(false);
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [loadUsers]);

  const refresh = useCallback(async (): Promise<void> => {
    await loadUsers(true);
  }, [loadUsers]);

  return { state, isRefreshing, refresh };
}
