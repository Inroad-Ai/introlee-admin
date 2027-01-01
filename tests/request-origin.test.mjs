import assert from "node:assert/strict";
import { test } from "node:test";

import { isSameOriginPost } from "../lib/request-origin.ts";

test("only this app may post the export and reveal forms", () => {
  const from = (site) => isSameOriginPost(new Headers(site ? { "sec-fetch-site": site } : {}));
  assert.equal(from("same-origin"), true);
  assert.equal(from(null), true);
  assert.equal(from("same-site"), false);
  assert.equal(from("cross-site"), false);
  assert.equal(from("none"), false);
});
