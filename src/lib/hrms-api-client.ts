/**
 * GESMIO HRMS — Client-side API helper
 *
 * Used by Client Components to call HRMS BFF routes directly. The
 * HttpOnly session cookie is sent automatically by the browser on
 * same-origin requests. On 401/403, the user is redirected to login.
 */

export class HrmsClientError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "HrmsClientError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 401) {
    // Session expired — full redirect is appropriate here; useRouter is not
    // available in this utility module.
    if (typeof window !== "undefined") {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/hrms/login";
    }
    throw new HrmsClientError("Session expired.", response.status);
  }
  // 403 means authenticated but not authorized — the session is still valid.
  // Do not redirect or destroy the session; surface the error to the UI.
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as {
        message?: unknown;
        detail?: unknown;
      };
      if (typeof payload.message === "string" && payload.message.trim()) {
        message = payload.message.trim();
      } else if (typeof payload.detail === "string" && payload.detail.trim()) {
        message = payload.detail.trim();
      }
    } catch {
      // Keep fallback status message when error body is empty or non-JSON.
    }
    throw new HrmsClientError(message, response.status);
  }
  return (await response.json()) as T;
}

/** GET a JSON resource from an HRMS BFF route. */
export async function hrmsClientGet<T>(path: string): Promise<T> {
  const response = await fetch(`/api/hrms${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  return handleResponse<T>(response);
}

/** POST a JSON body to an HRMS BFF route. */
export async function hrmsClientPost<T>(
  path: string,
  body: unknown,
): Promise<T> {
  const response = await fetch(`/api/hrms${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return handleResponse<T>(response);
}
