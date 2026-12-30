/**
 * Shared API, asynchronous state, and filtering type definitions.
 * Demonstrates discriminated unions, generics, union types, and optional properties.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiErrorKind =
  | "network"
  | "http"
  | "parse"
  | "timeout"
  | "abort"
  | "validation";

export interface ApiErrorDetails {
  readonly kind: ApiErrorKind;
  readonly message: string;
  readonly statusCode?: number;
  readonly statusText?: string;
  readonly endpoint?: string;
  readonly timestamp: string;
}

/**
 * Discriminated union representing the outcome of an HTTP request.
 * Callers narrow on `result.ok` to safely access either `data` or `error`.
 */
export type ApiResult<T> =
  | {
      readonly ok: true;
      readonly data: T;
      readonly latencyMs: number;
      readonly fetchedAt: string;
    }
  | {
      readonly ok: false;
      readonly error: ApiErrorDetails;
    };

/**
 * Discriminated union for UI async state management.
 * Keeps previousData available during background refreshes or recoverable errors.
 */
export type AsyncState<T> =
  | { readonly status: "idle" }
  | { readonly status: "loading"; readonly previousData?: T }
  | {
      readonly status: "success";
      readonly data: T;
      readonly latencyMs: number;
      readonly lastUpdated: string;
    }
  | {
      readonly status: "error";
      readonly error: ApiErrorDetails;
      readonly previousData?: T;
    };

export type UserSortField = "name" | "username" | "company" | "city";
export type SortDirection = "asc" | "desc";

export interface UserFilterCriteria {
  readonly query: string;
  readonly sortBy: UserSortField;
  readonly direction: SortDirection;
  readonly city?: string;
}
