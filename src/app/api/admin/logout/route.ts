import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  revokeCurrentAdminSession,
} from "@/services/admin-auth";


export async function POST(request: Request) {
  await revokeCurrentAdminSession();
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  return res;
}
