const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')

/** Field name → message, as returned by the API with a 422. */
export type FieldErrors = Record<string, string>

/** An error response from the API (any non-2xx status). */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldErrors

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** The request never got an answer: the API is down, unreachable or blocked by CORS. */
export class NetworkError extends Error {
  constructor() {
    super(`Could not reach the API at ${BASE_URL}. Check that the backend is running.`)
    this.name = 'NetworkError'
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

/**
 * Sends a JSON request to the API and returns the parsed body
 * (undefined for 204 No Content). Throws ApiError or NetworkError.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    // An aborted request is not a failure; let the caller see the abort.
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new NetworkError()
  }

  if (response.status === 204) {
    return undefined as T
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const details = isRecord(payload) ? payload : {}
    const message =
      typeof details.message === 'string'
        ? details.message
        : `The request failed (HTTP ${response.status}).`
    const fieldErrors = isRecord(details.errors) ? (details.errors as FieldErrors) : {}

    throw new ApiError(response.status, message, fieldErrors)
  }

  return payload as T
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** A message that is safe to show to the user for any thrown value. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.'
}
