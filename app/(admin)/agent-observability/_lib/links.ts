/** Where each level of Person > Goal > Thread lives. Ids only ever travel in
 * the URL; the pages show names and titles. */
const ROOT = "/agent-observability";
export const NO_GOAL = "none";

export function personHref(userId: string): string {
  return `${ROOT}/users/${userId}`;
}

export function goalHref(userId: string, goalId: string | null): string {
  return `${ROOT}/users/${userId}/goals/${goalId ?? NO_GOAL}`;
}

export function threadHref(userId: string, threadId: string): string {
  return `${ROOT}/users/${userId}/threads/${encodeURIComponent(threadId)}`;
}

/** A URL segment back to the id it was made from. */
export function fromSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function personTitle(name?: string | null, email?: string | null): string {
  return name?.trim() || email?.trim() || "Person not recorded";
}

export function goalTitle(goal: { goal_id: string | null; title: string | null }): string {
  if (!goal.goal_id) return "Tied to no goal";
  return goal.title?.trim() || "Untitled goal";
}
