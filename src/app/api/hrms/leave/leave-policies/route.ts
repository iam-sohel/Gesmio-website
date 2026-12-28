import { NextRequest, NextResponse } from "next/server";

const apiBase = () => process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");

export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }

  const base = apiBase();
  if (!base) return NextResponse.json({ message: "HRMS API is not configured." }, { status: 503 });

  try {
    const upstream = await fetch(`${base}/api/v1/leave/leave-policies`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { message: "Unable to load leave policies." },
        { status: upstream.status >= 500 ? 502 : upstream.status },
      );
    }
    return NextResponse.json(await upstream.json());
  } catch {
    return NextResponse.json({ message: "HRMS service is temporarily unavailable." }, { status: 502 });
  }
}
