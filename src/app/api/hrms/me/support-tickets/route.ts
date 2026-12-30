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
    const upstream = await fetch(`${base}/api/v1/me/support-tickets`, {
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
      return NextResponse.json(
        { message: "Unable to load support tickets." },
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

  let body: { categoryId?: unknown; subject?: unknown; description?: unknown; priority?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (typeof body.subject !== "string" || !body.subject) {
    return NextResponse.json({ message: "Subject is required." }, { status: 400 });
  }

  const payload: Record<string, unknown> = {
    subject: body.subject,
  };
  if (typeof body.categoryId === "string" && body.categoryId) {
    payload.categoryId = body.categoryId;
  }
  if (typeof body.description === "string") {
    payload.description = body.description;
  }
  if (typeof body.priority === "string" && body.priority) {
    payload.priority = body.priority;
  }

  try {
    const upstream = await fetch(`${base}/api/v1/me/support-tickets`, {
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
      return NextResponse.json(
        { message: "Unable to create support ticket." },
        { status: upstream.status >= 500 ? 502 : upstream.status },
      );
    }
    const data = await upstream.json();
    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ message: "HRMS service is temporarily unavailable." }, { status: 502 });
  }
}
