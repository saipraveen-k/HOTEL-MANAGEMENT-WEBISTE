import { NextResponse } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : undefined;
  const session = await readSession(token);
  if (!session) {
    return NextResponse.json({ message: "Sign in again" }, { status: 401 });
  }

  const response = NextResponse.json({ isAdmin: session.isAdmin });
  response.cookies.set(SESSION_COOKIE, token!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(session.expires * 1000)
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
