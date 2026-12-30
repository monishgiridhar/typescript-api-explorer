import { ArrowDownAZ, ArrowUpZA, Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { UserFilterCriteria, UserSortField } from "@/types/api";

export interface SearchFilterBarProps {
  readonly criteria: UserFilterCriteria;
  readonly cities: readonly string[];
  readonly totalCount: number;
  readonly filteredCount: number;
  readonly onChange: (next: UserFilterCriteria) => void;
  readonly onReset: () => void;
}

const SORT_OPTIONS: readonly { readonly value: UserSortField; readonly label: string }[] = [
  { value: "name", label: "Name" },
  { value: "username", label: "Username" },
  { value: "company", label: "Company" },
  { value: "city", label: "City" },
];

export function SearchFilterBar({
  criteria,
  cities,
  totalCount,
  filteredCount,
  onChange,
  onReset,
}: SearchFilterBarProps) {
  const hasActiveFilters =
    criteria.query.trim().length > 0 ||
    (criteria.city !== undefined && criteria.city !== "all") ||
    criteria.sortBy !== "name" ||
    criteria.direction !== "asc";

  const handleSortFieldChange = (value: string): void => {
    const validField = SORT_OPTIONS.find((option) => option.value === value);
    if (validField) {
      onChange({ ...criteria, sortBy: validField.value });
    }
  };

  const toggleDirection = (): void => {
    onChange({
      ...criteria,
      direction: criteria.direction === "asc" ? "desc" : "asc",
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={criteria.query}
            onChange={(event) =>
              onChange({ ...criteria, query: event.target.value })
            }
            placeholder="Search by name, username, email, company, or city..."
            aria-label="Search users"
            className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
          {criteria.query.length > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...criteria, query: "" })}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by city"
            value={criteria.city ?? "all"}
            onChange={(event) =>
              onChange({ ...criteria, city: event.target.value })
            }
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            <option value="all">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort users by"
            value={criteria.sortBy}
            onChange={(event) => handleSortFieldChange(event.target.value)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                Sort: {option.label}
              </option>
            ))}
          </select>

          <Button
            variant="secondary"
            size="sm"
            onClick={toggleDirection}
            aria-label={`Sort direction: ${
              criteria.direction === "asc" ? "ascending" : "descending"
            }`}
            title={
              criteria.direction === "asc"
                ? "Ascending (A-Z)"
                : "Descending (Z-A)"
            }
            className="h-9 px-2.5"
          >
            {criteria.direction === "asc" ? (
              <ArrowDownAZ className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ArrowUpZA className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing{" "}
          <strong className="font-semibold text-slate-800">
            {filteredCount}
          </strong>{" "}
          of {totalCount} users
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="font-medium text-slate-700 underline-offset-2 hover:text-slate-900 hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
