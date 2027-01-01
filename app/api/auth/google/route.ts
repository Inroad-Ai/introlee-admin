import { NextResponse } from "next/server";

import {
  browserDigest,
  newBrowserKey,
  SIGNIN_COOKIE_MAX_AGE_SECONDS,
  SIGNIN_COOKIE_NAME,
  SIGNIN_COOKIE_PATH,
} from "@/lib/auth/signin-binding";
import { env } from "@/lib/env";

export async function GET() {
  const browserKey = newBrowserKey();
  const start = new URL(`${env.INROAD_ADMIN_API_URL}/admin/auth/google/start`);
  start.searchParams.set("browser", await browserDigest(browserKey));
  const response = NextResponse.redirect(start);
  response.cookies.set({
    name: SIGNIN_COOKIE_NAME,
    value: browserKey,
    httpOnly: true,
    secure: new URL(env.INROAD_ADMIN_APP_URL).protocol === "https:",
    // Lax, because the way back from Google is a cross-site navigation.
    sameSite: "lax",
    path: SIGNIN_COOKIE_PATH,
    maxAge: SIGNIN_COOKIE_MAX_AGE_SECONDS,
  });
  return response;
}
