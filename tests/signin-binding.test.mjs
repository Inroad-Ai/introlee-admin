import assert from "node:assert/strict";
import { test } from "node:test";

import { browserDigest, newBrowserKey } from "../lib/auth/signin-binding.ts";

test("every sign-in gets its own key, long enough for the API", () => {
  const key = newBrowserKey();
  assert.match(key, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(key, newBrowserKey());
});

test("the digest is SHA-256 in hex, as the API computes it", async () => {
  assert.equal(
    await browserDigest("abc"),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
});
