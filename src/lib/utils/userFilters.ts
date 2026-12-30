import type { UserFilterCriteria } from "@/types/api";
import type { User } from "@/types/jsonPlaceholder";

/**
 * Filters users across name, username, email, company, and city, then applies deterministic sorting.
 */
export function filterAndSortUsers(
  users: readonly User[],
  criteria: UserFilterCriteria
): User[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();
  const normalizedCity = criteria.city?.trim().toLowerCase();

  const filtered = users.filter((user) => {
    if (
      normalizedCity &&
      normalizedCity !== "all" &&
      user.address.city.toLowerCase() !== normalizedCity
    ) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchableFields: readonly string[] = [
      user.name,
      user.username,
      user.email,
      user.address.city,
      user.company?.name ?? "",
      user.website ?? "",
    ];

    return searchableFields.some((field) =>
      field.toLowerCase().includes(normalizedQuery)
    );
  });

  const directionMultiplier = criteria.direction === "asc" ? 1 : -1;

  return [...filtered].sort((a, b) => {
    const left = getSortValue(a, criteria.sortBy);
    const right = getSortValue(b, criteria.sortBy);
    return left.localeCompare(right) * directionMultiplier;
  });
}

function getSortValue(user: User, field: UserFilterCriteria["sortBy"]): string {
  switch (field) {
    case "name":
      return user.name;
    case "username":
      return user.username;
    case "company":
      return user.company?.name ?? "";
    case "city":
      return user.address.city;
  }
}

/**
 * Extracts a sorted list of unique city names from the loaded users.
 */
export function getUniqueCities(users: readonly User[]): string[] {
  const cities = new Set<string>();
  for (const user of users) {
    if (user.address.city) {
      cities.add(user.address.city);
    }
  }
  return Array.from(cities).sort((a, b) => a.localeCompare(b));
}

/**
 * Generates up to two uppercase initials for a user's avatar badge.
 */
export function getUserInitials(name: string): string {
  const parts = name
    .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "??";
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.charAt(0) ?? "" : "";
  return `${first}${last}`.toUpperCase();
}

/**
 * Formats an ISO timestamp into a concise local time string (e.g. "15:12:04").
 */
export function formatTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

/**
 * Ensures a bare domain returned by JSONPlaceholder (e.g. "hildegard.org") is a valid HTTPS URL.
 */
export function normalizeWebsiteUrl(website: string): string {
  const trimmed = website.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}
