import { SearchX } from "lucide-react";
import { UserCard } from "@/components/dashboard/UserCard";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import type { AsyncState } from "@/types/api";
import type { User, UserId } from "@/types/jsonPlaceholder";

export interface UserListProps {
  readonly usersState: AsyncState<User[]>;
  readonly filteredUsers: readonly User[];
  readonly selectedUserId: UserId | null;
  readonly onSelectUser: (user: User) => void;
  readonly onRetry: () => void;
  readonly onResetFilters: () => void;
}

export function UserList({
  usersState,
  filteredUsers,
  selectedUserId,
  onSelectUser,
  onRetry,
  onResetFilters,
}: UserListProps) {
  if (usersState.status === "loading" && !usersState.previousData) {
    return <LoadingSkeleton variant="user-card" count={6} />;
  }

  if (usersState.status === "error" && !usersState.previousData) {
    return (
      <ErrorState
        title="Failed to load users"
        error={usersState.error}
        onRetry={onRetry}
      />
    );
  }

  return (
    <div className="space-y-3">
      {usersState.status === "error" && usersState.previousData && (
        <ErrorState
          title="Refresh failed — showing last loaded data"
          error={usersState.error}
          onRetry={onRetry}
          compact
        />
      )}

      {filteredUsers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No matching users found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting your search query or clearing active filters.
          </p>
          <div className="mt-4">
            <Button variant="secondary" size="sm" onClick={onResetFilters}>
              Reset filters
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredUsers.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              isSelected={user.id === selectedUserId}
              onSelect={onSelectUser}
            />
          ))}
        </div>
      )}
    </div>
  );
}
