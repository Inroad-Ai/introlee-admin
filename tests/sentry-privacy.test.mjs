import assert from "node:assert/strict";
import { test } from "node:test";

import { removePersonalData } from "../lib/sentry-privacy.ts";

test("an error report keeps the error and drops who it was about", () => {
  const event = removePersonalData({
    type: undefined,
    message: "Failed",
    user: { email: "person@example.com" },
    request: { url: "https://admin.example.com/users?q=person@example.com" },
    breadcrumbs: [{ data: { url: "/admin/panel/users?q=person@example.com" } }],
    exception: {
      values: [
        { type: "Error", stacktrace: { frames: [{ function: "load", vars: { token: "abc" } }] } },
      ],
    },
    contexts: {
      nextjs: { request_path: "/users?q=person@example.com", router_kind: "App Router" },
    },
  });
  assert.equal(event.message, "Failed");
  assert.equal(event.contexts.nextjs.router_kind, "App Router");
  assert.deepEqual(event.exception.values[0].stacktrace.frames, [{ function: "load" }]);
  assert.ok(!JSON.stringify(event).includes("person@example.com"));
});
