import type { ApiErrorDetails, ApiResult, HttpMethod } from "@/types/api";

export interface RequestOptions<T> {
  readonly method?: HttpMethod;
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
  readonly headers?: Readonly<Record<string, string>>;
  readonly validate?: (payload: unknown) => payload is T;
}

const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * Structured error class for failed API requests.
 */
export class ApiRequestError extends Error {
  public readonly details: ApiErrorDetails;

  constructor(details: ApiErrorDetails) {
    super(details.message);
    this.name = "ApiRequestError";
    this.details = details;
  }
}

export function isApiRequestError(error: unknown): error is ApiRequestError {
  return error instanceof ApiRequestError;
}

/**
 * Generic, type-safe wrapper around the Fetch API.
 * - Handles timeouts and external AbortSignals cleanly.
 * - Distinguishes HTTP, network, timeout, JSON parse, and payload validation failures.
 * - Measures request latency for dashboard observability.
 */
export async function fetchJson<T>(
  url: string,
  options: RequestOptions<T> = {}
): Promise<ApiResult<T>> {
  const {
    method = "GET",
    signal: externalSignal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers,
    validate,
  } = options;

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = (): void => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      return {
        ok: false,
        error: {
          kind: "abort",
          message: "Request was cancelled before starting.",
          endpoint: url,
          timestamp: new Date().toISOString(),
        },
      };
    }
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const startedAt = performance.now();

  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...headers,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        ok: false,
        error: {
          kind: "http",
          message: `Request failed with HTTP ${response.status}${
            response.statusText ? ` (${response.statusText})` : ""
          }.`,
          statusCode: response.status,
          statusText: response.statusText || undefined,
          endpoint: url,
          timestamp: new Date().toISOString(),
        },
      };
    }

    let parsed: unknown;
    try {
      parsed = await response.json();
    } catch {
      return {
        ok: false,
        error: {
          kind: "parse",
          message: "The server returned an invalid JSON payload.",
          statusCode: response.status,
          endpoint: url,
          timestamp: new Date().toISOString(),
        },
      };
    }

    if (validate && !validate(parsed)) {
      return {
        ok: false,
        error: {
          kind: "validation",
          message:
            "API response did not match the expected TypeScript contract.",
          statusCode: response.status,
          endpoint: url,
          timestamp: new Date().toISOString(),
        },
      };
    }

    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));

    return {
      ok: true,
      data: parsed as T,
      latencyMs,
      fetchedAt: new Date().toISOString(),
    };
  } catch (error: unknown) {
    if (timedOut) {
      return {
        ok: false,
        error: {
          kind: "timeout",
          message: `Request timed out after ${timeoutMs / 1000}s.`,
          endpoint: url,
          timestamp: new Date().toISOString(),
        },
      };
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      return {
        ok: false,
        error: {
          kind: "abort",
          message: "Request was cancelled.",
          endpoint: url,
          timestamp: new Date().toISOString(),
        },
      };
    }

    const message =
      error instanceof Error && error.message
        ? `Network error: ${error.message}`
        : "Unable to reach the API. Check your internet connection and try again.";

    return {
      ok: false,
      error: {
        kind: "network",
        message,
        endpoint: url,
        timestamp: new Date().toISOString(),
      },
    };
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}
