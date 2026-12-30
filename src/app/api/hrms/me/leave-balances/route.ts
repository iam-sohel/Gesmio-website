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

  const year = request.nextUrl.searchParams.get("year");
  const url = new URL(`${base}/api/v1/me/leave-balances`);
  if (year) url.searchParams.set("year", year);

  try {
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
      let message = "Unable to load leave balances.";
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
