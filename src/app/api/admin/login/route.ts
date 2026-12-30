import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminConfigured,
  adminCookieOptions,
  checkAdminPassword,
  createAdminSession,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "not-configured" }, { status: 503 });
  }
  const body = (await request.json().catch(() => null)) as {
    password?: unknown;
  } | null;
  if (!checkAdminPassword(body?.password)) {
    return NextResponse.json({ error: "wrong-password" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createAdminSession(), adminCookieOptions());
  return response;
}
