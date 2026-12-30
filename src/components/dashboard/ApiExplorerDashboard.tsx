"use client";

import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/dashboard/Header";
import { SearchFilterBar } from "@/components/dashboard/SearchFilterBar";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { UserList } from "@/components/dashboard/UserList";
import { UserPostsPanel } from "@/components/dashboard/UserPostsPanel";
import { useUserPosts } from "@/hooks/useUserPosts";
import { useUsers } from "@/hooks/useUsers";
import {
  filterAndSortUsers,
  getUniqueCities,
} from "@/lib/utils/userFilters";
import type { UserFilterCriteria } from "@/types/api";
import type { User, UserId } from "@/types/jsonPlaceholder";

const INITIAL_FILTER_CRITERIA: UserFilterCriteria = {
  query: "",
  sortBy: "name",
  direction: "asc",
  city: "all",
};

export function ApiExplorerDashboard() {
  const { state: usersState, isRefreshing, refresh: refreshUsers } = useUsers();
  const [criteria, setCriteria] = useState<UserFilterCriteria>(
    INITIAL_FILTER_CRITERIA
  );
  const [selectedUserId, setSelectedUserId] = useState<UserId | null>(null);

  const allUsers: readonly User[] = useMemo(() => {
    if (usersState.status === "success") {
      return usersState.data;
    }
    if (usersState.status === "loading" || usersState.status === "error") {
      return usersState.previousData ?? [];
    }
    return [];
  }, [usersState]);

  const cities = useMemo(() => getUniqueCities(allUsers), [allUsers]);

  const filteredUsers = useMemo(
    () => filterAndSortUsers(allUsers, criteria),
    [allUsers, criteria]
  );

  // Auto-select the first user once data arrives so the dashboard is immediately informative.
  useEffect(() => {
    if (selectedUserId === null && allUsers.length > 0) {
      const firstUser = allUsers[0];
      if (firstUser) {
        setSelectedUserId(firstUser.id);
      }
    }
  }, [allUsers, selectedUserId]);

  const selectedUser: User | null = useMemo(
    () => allUsers.find((user) => user.id === selectedUserId) ?? null,
    [allUsers, selectedUserId]
  );

  const { state: postsState, refresh: refreshPosts } =
    useUserPosts(selectedUserId);

  const handleGlobalRefresh = (): void => {
    void refreshUsers();
    if (selectedUserId !== null) {
      void refreshPosts();
    }
  };

  const handleResetFilters = (): void => {
    setCriteria(INITIAL_FILTER_CRITERIA);
  };

  const lastUpdated =
    usersState.status === "success" ? usersState.lastUpdated : undefined;

  const latestLatencyMs: number | null =
    postsState.status === "success"
      ? postsState.latencyMs
      : usersState.status === "success"
        ? usersState.latencyMs
        : null;

  const selectedUserPostsCount: number | null =
    postsState.status === "success" ? postsState.data.length : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        isRefreshing={isRefreshing}
        isLoading={usersState.status === "loading"}
        hasError={usersState.status === "error"}
        lastUpdated={lastUpdated}
        onRefresh={handleGlobalRefresh}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <StatsBar
          totalUsers={allUsers.length}
          visibleUsers={filteredUsers.length}
          selectedUserPostsCount={selectedUserPostsCount}
          latencyMs={latestLatencyMs}
        />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left column: Search, filter & user cards */}
          <section
            aria-label="Users directory"
            className="space-y-4 lg:col-span-7"
          >
            <SearchFilterBar
              criteria={criteria}
              cities={cities}
              totalCount={allUsers.length}
              filteredCount={filteredUsers.length}
              onChange={setCriteria}
              onReset={handleResetFilters}
            />

            <UserList
              usersState={usersState}
              filteredUsers={filteredUsers}
              selectedUserId={selectedUserId}
              onSelectUser={(user) => setSelectedUserId(user.id)}
              onRetry={() => void refreshUsers()}
              onResetFilters={handleResetFilters}
            />
          </section>

          {/* Right column: Selected user details & posts */}
          <section
            aria-label="Selected user posts"
            className="lg:sticky lg:top-20 lg:col-span-5"
          >
            <UserPostsPanel
              user={selectedUser}
              postsState={postsState}
              onRefreshPosts={() => void refreshPosts()}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
