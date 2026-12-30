import { NextRequest, NextResponse } from "next/server";

const COOKIE = "gesmio_hrms_session";
const apiBase = () => process.env.GESMIO_API_BASE_URL?.trim().replace(/\/+$/, "");

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }

  const base = apiBase();
  if (!base) return NextResponse.json({ message: "HRMS API is not configured." }, { status: 503 });

  let body: { email?: unknown; password?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ message: "Enter a valid email and password." }, { status: 400 });
  }
  if (typeof body.email !== "string" || typeof body.password !== "string" ||
      !body.email.trim() || !body.password) {
    return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${base}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: body.email.trim(), password: body.password }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    return NextResponse.json({ message: "HRMS service is temporarily unavailable." }, { status: 502 });
  }

  if (!upstream.ok) {
    const message = upstream.status === 401 ? "Invalid email or password."
      : upstream.status === 403 ? "This account cannot sign in."
      : upstream.status >= 500 ? "HRMS service is temporarily unavailable."
      : "Unable to sign in. Check your details and try again.";
    return NextResponse.json({ message }, { status: upstream.status });
  }

  let result: { accessToken?: string; tokenType?: string; expiresAt?: string };
  try { result = await upstream.json(); } catch {
    return NextResponse.json({ message: "HRMS returned an invalid response." }, { status: 502 });
  }

  const expires = result.expiresAt ? Date.parse(result.expiresAt) : NaN;
  const maxAge = Math.floor((expires - Date.now()) / 1000);
  if (!result.accessToken || result.tokenType?.toLowerCase() !== "bearer" ||
      !Number.isFinite(expires) || maxAge <= 0) {
    return NextResponse.json({ message: "HRMS returned an invalid session." }, { status: 502 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set({
    name: COOKIE, value: result.accessToken, httpOnly: true,
    secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", expires: new Date(expires), maxAge,
  });
  return response;
}
