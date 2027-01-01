/** False when another site, or another subdomain, sent this form. Browsers set
 * Sec-Fetch-Site themselves; page code cannot change it. The Origin header is
 * no help here: our no-referrer policy makes it "null" on form posts. */
export function isSameOriginPost(headers: Headers): boolean {
  const site = headers.get("sec-fetch-site");
  return site === null || site === "same-origin";
}
