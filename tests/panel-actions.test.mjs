import assert from "node:assert/strict";
import { test } from "node:test";

import { panelActionPermission, returnPath } from "../lib/panel-actions.ts";

test("a known write names the permission it needs", () => {
  const user = "/admin/panel/users/0b0e7d3c-1111-4222-8333-444455556666";
  assert.equal(panelActionPermission("POST", `${user}/disable`), "users.disable");
  assert.equal(panelActionPermission("PATCH", "/admin/panel/staff/abc"), "admins.manage");
  assert.equal(panelActionPermission("POST", "/admin/panel/outreach/pauses"), "outreach.pause");
});

test("any other path or method is refused", () => {
  for (const [method, path] of [
    ["POST", "/admin/panel/../auth/logout"],
    ["POST", "/admin/panel/users/../staff"],
    ["POST", "/admin/panel/users/a/b/disable"],
    ["POST", "/admin/panel/users/abc/reveal"],
    ["POST", "/admin/panel/staff/abc"],
    ["PATCH", "/admin/panel/staff"],
    ["POST", "https://example.com/admin/panel/staff"],
    ["POST", ""],
  ]) {
    assert.equal(panelActionPermission(method, path), null, `${method} ${path}`);
  }
});

test("the result goes back to the page, without the last result", () => {
  assert.equal(
    returnPath("/users/abc?tab=actions&error=old&operation=old", "done", "Done."),
    "/users/abc?tab=actions&done=Done.",
  );
});

test("a return address never leaves this app", () => {
  for (const target of [
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "javascript:alert(1)",
  ]) {
    assert.equal(returnPath(target, "done", "x"), "/overview?done=x", target);
  }
  for (const target of ["/.//example.com", "/..//example.com", "/a/..//example.com"]) {
    assert.match(returnPath(target, "done", "x"), /^\/(?!\/)/, target);
  }
});
