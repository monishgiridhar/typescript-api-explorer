import { fetchJson } from "@/lib/api/client";
import type { ApiResult } from "@/types/api";
import type { Comment, Post, PostId, User, UserId } from "@/types/jsonPlaceholder";

export const JSONPLACEHOLDER_BASE_URL = "https://jsonplaceholder.typicode.com";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Runtime type guard verifying that an unknown JSON object conforms to the User interface.
 */
export function isUser(value: unknown): value is User {
  if (!isRecord(value)) return false;
  if (
    typeof value.id !== "number" ||
    typeof value.name !== "string" ||
    typeof value.username !== "string" ||
    typeof value.email !== "string"
  ) {
    return false;
  }

  if (!isRecord(value.address)) return false;
  const address = value.address;
  if (
    typeof address.street !== "string" ||
    typeof address.suite !== "string" ||
    typeof address.city !== "string" ||
    typeof address.zipcode !== "string" ||
    !isRecord(address.geo) ||
    typeof address.geo.lat !== "string" ||
    typeof address.geo.lng !== "string"
  ) {
    return false;
  }

  return true;
}

export function isUserArray(value: unknown): value is User[] {
  return Array.isArray(value) && value.every(isUser);
}

/**
 * Runtime type guard verifying that an unknown JSON object conforms to the Post interface.
 */
export function isPost(value: unknown): value is Post {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.userId === "number" &&
    typeof value.title === "string" &&
    typeof value.body === "string"
  );
}

export function isPostArray(value: unknown): value is Post[] {
  return Array.isArray(value) && value.every(isPost);
}

/**
 * Runtime type guard verifying that an unknown JSON object conforms to the Comment interface.
 */
export function isComment(value: unknown): value is Comment {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.postId === "number" &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    typeof value.body === "string"
  );
}

export function isCommentArray(value: unknown): value is Comment[] {
  return Array.isArray(value) && value.every(isComment);
}

/**
 * Fetches all users from JSONPlaceholder `/users`.
 */
export async function fetchUsers(
  signal?: AbortSignal
): Promise<ApiResult<User[]>> {
  return fetchJson<User[]>(`${JSONPLACEHOLDER_BASE_URL}/users`, {
    signal,
    validate: isUserArray,
  });
}

/**
 * Fetches all posts authored by a specific user via `/posts?userId={id}`.
 */
export async function fetchPostsByUserId(
  userId: UserId,
  signal?: AbortSignal
): Promise<ApiResult<Post[]>> {
  const endpoint = `${JSONPLACEHOLDER_BASE_URL}/posts?userId=${encodeURIComponent(
    String(userId)
  )}`;

  return fetchJson<Post[]>(endpoint, {
    signal,
    validate: isPostArray,
  });
}

/**
 * Fetches comments for a specific post via `/posts/{id}/comments`.
 */
export async function fetchCommentsByPostId(
  postId: PostId,
  signal?: AbortSignal
): Promise<ApiResult<Comment[]>> {
  const endpoint = `${JSONPLACEHOLDER_BASE_URL}/posts/${encodeURIComponent(
    String(postId)
  )}/comments`;

  return fetchJson<Comment[]>(endpoint, {
    signal,
    validate: isCommentArray,
  });
}
