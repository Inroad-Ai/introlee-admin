import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";
import { z } from "zod";

import { adminFetch } from "@/lib/api/client";
import { env } from "@/lib/env";
import { ADMIN_COOKIE_NAME, ADMIN_SESSION_MAX_AGE_SECONDS } from "@/lib/auth/constants";
import { SIGNIN_COOKIE_NAME, SIGNIN_COOKIE_PATH } from "@/lib/auth/signin-binding";

function adminAppUrl(path: string): URL {
  return new URL(path, env.INROAD_ADMIN_APP_URL);
}

async function signedLoginMetadata(request: NextRequest): Promise<string> {
  // The API's peer is this Next.js server, not the browser. Sign the browser
  // user agent so session metadata stays accurate without accepting a raw,
  // client-controlled forwarding header.
  const userAgent = request.headers.get("user-agent")?.slice(0, 300) || "unknown";
  return new SignJWT({ type: "admin_login_metadata", user_agent: userAgent })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("inroad-admin-api")
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(new TextEncoder().encode(env.INROAD_ADMIN_JWT_SECRET));
}

const exchanged = z.object({ session_token: z.string().min(1) });

/** The session token for a one-time login code, or null when it cannot be had. */
async function exchangeCode(request: NextRequest, code: string): Promise<string | null> {
  // No cookie: this browser did not start the sign-in the code came from.
  const browserKey = request.cookies.get(SIGNIN_COOKIE_NAME)?.value;
  if (!browserKey) return null;
  try {
    const response = await adminFetch(`${env.INROAD_ADMIN_API_URL}/admin/auth/exchange`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Inroad-Admin-Login-Metadata": await signedLoginMetadata(request),
      },
      body: JSON.stringify({ code, browser_key: browserKey }),
    });
    if (!response.ok) return null;
    return exchanged.parse(await response.json()).session_token;
  } catch {
    // No answer, or not the answer we expect: the person can sign in again.
    return null;
  }
}

export async function GET(request: NextRequest) {
  const response = await finishSignIn(request);
  // One attempt per cookie, however it ended.
  response.cookies.set({
    name: SIGNIN_COOKIE_NAME,
    value: "",
    path: SIGNIN_COOKIE_PATH,
    maxAge: 0,
  });
  return response;
}

async function finishSignIn(request: NextRequest): Promise<NextResponse> {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");
  if (error || !code) {
    return NextResponse.redirect(
      adminAppUrl(`/login?error=${encodeURIComponent(error ?? "invalid_callback")}`),
    );
  }

  const sessionToken = await exchangeCode(request, code);
  if (!sessionToken) return NextResponse.redirect(adminAppUrl("/login?error=exchange_failed"));

  // Google returns through a cross-site navigation. The admin cookie is
  // intentionally SameSite=Strict, so an immediate redirect to the protected
  // overview can arrive before the browser sends that fresh cookie. Route via
  // the ungated, same-origin completion page; it then performs the navigation
  // to the protected area without weakening the cookie policy.
  const response = NextResponse.redirect(adminAppUrl("/auth/complete"));
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: sessionToken,
    httpOnly: true,
    secure: new URL(env.INROAD_ADMIN_APP_URL).protocol === "https:",
    sameSite: "strict",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}
