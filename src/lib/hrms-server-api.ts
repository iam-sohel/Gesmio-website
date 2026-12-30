/**
 * GESMIO HRMS â€” Server-only API helper
 *
 * Used exclusively by Server Components to call the HRMS backend directly.
 * The session JWT is retrieved only from the existing HttpOnly cookie and
 * forwarded as a server-side Authorization header. It is never exposed to
 * the browser or included in client bundles.
 *
 * This helper bypasses the frontend BFF routes for Server Components that
 * cannot reliably self-fetch relative Next.js API routes in `next dev`.
 */

import { cache } from "react";
import { cookies } from "next/headers";
import "server-only";

import type { HrmsProfile } from "@/types/hrms";

const COOKIE = "gesmio_hrms_session";

export interface HrmsServerApiError extends Error {
  status: number;
}

/**
 * Fetch the authenticated user's profile directly from the HRMS backend,
 * forwarding the session token as a Bearer Authorization header.
 * Wrapped in React `cache()` to deduplicate calls within a single render pass.
 */
export const getProfileServer = cache(
  async (): Promise<
    | { data: HrmsProfile; status: number }
    | { error: HrmsServerApiError }
  > => {
  const token = (await cookies()).get(COOKIE)?.value ?? null;
  if (!token) {
    return {
      error: Object.assign(new Error("Not authenticated."), { status: 401 }),
    };
  }

  const base = process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");
  if (!base) {
    return {
      error: Object.assign(new Error("HRMS API is not configured."), {
        status: 503,
      }),
    };
  }

  let response: Response;
  try {
    response = await fetch(`${base}/api/v1/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    return {
      error: Object.assign(
        new Error("HRMS service is temporarily unavailable."),
        { status: 502 }
      ),
    };
  }

  if (!response.ok) {
    const err: HrmsServerApiError = Object.assign(
      new Error(`HRMS request failed with status ${response.status}`),
      { status: response.status }
    );
    return { error: err };
  }

  const data = (await response.json()) as HrmsProfile;
  return { data, status: response.status };
});
