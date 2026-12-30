import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminConfigured,
  isValidAdminSession,
} from "@/lib/admin-auth";

export async function GET() {
  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  return NextResponse.json({
    configured: adminConfigured(),
    admin: isValidAdminSession(cookie),
  });
}
