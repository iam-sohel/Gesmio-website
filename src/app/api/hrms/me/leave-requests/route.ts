import { NextRequest, NextResponse } from "next/server";

const COOKIE = "gesmio_hrms_session";
const apiBase = () => process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");

export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }

  const token = request.cookies.get(COOKIE)?.value;
  const base = apiBase();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  if (!base) return NextResponse.json({ message: "HRMS API is not configured." }, { status: 503 });

  try {
    const url = new URL(`${base}/api/v1/me/leave-requests`);
    url.searchParams.set("page", "0");
    url.searchParams.set("size", "20");
    url.searchParams.set("sort", "submittedAt,desc");

    const upstream = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });

    if (upstream.status === 401) {
      const response = NextResponse.json({ message: "Session expired. Sign in again." }, { status: 401 });
      response.cookies.delete(COOKIE);
      return response;
    }
    if (!upstream.ok) {
      let message = "Unable to load leave requests.";
      try {
        const error = await upstream.json();
        if (typeof error.detail === "string") message = error.detail;
        else if (typeof error.message === "string") message = error.message;
      } catch {}

      return NextResponse.json(
        { message },
        { status: upstream.status >= 500 ? 502 : upstream.status },
      );
    }
    return NextResponse.json(await upstream.json());
  } catch {
    return NextResponse.json({ message: "HRMS service is temporarily unavailable." }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }

  const token = request.cookies.get(COOKIE)?.value;
  const base = apiBase();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  if (!base) return NextResponse.json({ message: "HRMS API is not configured." }, { status: 503 });

  let body: { leavePolicyId?: unknown; startDate?: unknown; endDate?: unknown; requestedDays?: unknown; reason?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (typeof body.leavePolicyId !== "string" || !body.leavePolicyId ||
      typeof body.startDate !== "string" || !body.startDate ||
      typeof body.endDate !== "string" || !body.endDate) {
    return NextResponse.json({ message: "Leave policy, start date, and end date are required." }, { status: 400 });
  }

  const payload: Record<string, unknown> = {
    leavePolicyId: body.leavePolicyId,
    startDate: body.startDate,
    endDate: body.endDate,
  };
  if (typeof body.requestedDays === "string" && body.requestedDays) {
    payload.requestedDays = body.requestedDays;
  }
  if (typeof body.reason === "string") {
    payload.reason = body.reason;
  }

  try {
    const upstream = await fetch(`${base}/api/v1/me/leave-requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });

    if (upstream.status === 401) {
      const response = NextResponse.json({ message: "Session expired. Sign in again." }, { status: 401 });
      response.cookies.delete(COOKIE);
      return response;
    }
    if (!upstream.ok) {
      let message = "Unable to submit leave request.";
      try { const err = await upstream.json(); if (err.message) message = err.message; } catch {}
      return NextResponse.json({ message }, { status: upstream.status >= 500 ? 502 : upstream.status });
    }
    const data = await upstream.json();
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ message: "HRMS service is temporarily unavailable." }, { status: 502 });
  }
}
