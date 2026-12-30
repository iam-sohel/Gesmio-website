import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) {
    return NextResponse.json({ message: "Invalid request origin." }, { status: 403 });
  }

  const response = NextResponse.json({ signedOut: true });
  response.cookies.set({
    name: "gesmio_hrms_session", value: "", httpOnly: true,
    secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", expires: new Date(0), maxAge: 0,
  });
  return response;
}
