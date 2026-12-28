import { NextRequest, NextResponse } from "next/server";

const COOKIE = "gesmio_hrms_session";
const apiBase = () => process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }

  const { id } = await params;
  const token = request.cookies.get(COOKIE)?.value;
  const base = apiBase();
  if (!token) return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  if (!base) return NextResponse.json({ message: "HRMS API is not configured." }, { status: 503 });

  try {
    const upstream = await fetch(`${base}/api/v1/me/notifications/${encodeURIComponent(id)}/read`, {
      method: "POST",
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
        { message: "Unable to mark notification as read." },
        { status: upstream.status >= 500 ? 502 : upstream.status },
      );
    }
    return NextResponse.json(await upstream.json());
  } catch {
    return NextResponse.json({ message: "HRMS service is temporarily unavailable." }, { status: 502 });
  }
}
