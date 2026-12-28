import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ signedOut: true });
  response.cookies.set({
    name: "gesmio_hrms_session", value: "", httpOnly: true,
    secure: process.env.NODE_ENV === "production", sameSite: "lax",
    path: "/", expires: new Date(0), maxAge: 0,
  });
  return response;
}
