import { Building2, ChevronRight, Mail, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getUserInitials } from "@/lib/utils/userFilters";
import type { User } from "@/types/jsonPlaceholder";

export interface UserCardProps {
  readonly user: User;
  readonly isSelected: boolean;
  readonly onSelect: (user: User) => void;
}

export function UserCard({ user, isSelected, onSelect }: UserCardProps) {
  const initials = getUserInitials(user.name);

  return (
    <button
      type="button"
      onClick={() => onSelect(user)}
      aria-pressed={isSelected}
      className={`group w-full rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-1 ${
        isSelected
          ? "border-slate-900 bg-slate-900/[0.03] ring-1 ring-slate-900"
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold ${
              isSelected
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 group-hover:bg-slate-200"
            }`}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {user.name}
            </h3>
            <p className="truncate font-mono text-xs text-slate-500">
              @{user.username}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Badge tone={isSelected ? "info" : "neutral"}>#{user.id}</Badge>
          <ChevronRight
            className={`h-4 w-4 transition-transform ${
              isSelected
                ? "translate-x-0.5 text-slate-900"
                : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-slate-500"
            }`}
            aria-hidden="true"
          />
        </div>
      </div>

      <dl className="mt-3.5 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <dt className="sr-only">Email</dt>
          <dd className="truncate">{user.email}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Building2
            className="h-3.5 w-3.5 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <dt className="sr-only">Company</dt>
          <dd className="truncate">{user.company?.name ?? "Independent"}</dd>
        </div>
        <div className="flex items-center gap-2">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <dt className="sr-only">City</dt>
          <dd className="truncate">{user.address.city}</dd>
        </div>
      </dl>
    </button>
  );
}
