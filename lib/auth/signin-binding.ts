/** Ties a sign-in to the browser that started it. The app keeps a random key in a
 * short-lived cookie and gives the API only its digest; the one-time login code at
 * the end works only with the key. So a link to someone else's sign-in does nothing. */

export const SIGNIN_COOKIE_NAME = "inroad_admin_signin";
export const SIGNIN_COOKIE_PATH = "/auth/callback";
// As long as the API accepts the sign-in it started.
export const SIGNIN_COOKIE_MAX_AGE_SECONDS = 10 * 60;

export function newBrowserKey(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
}

export async function browserDigest(browserKey: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(browserKey));
  return Buffer.from(digest).toString("hex");
}
