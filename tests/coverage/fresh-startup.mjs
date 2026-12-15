import test from "node:test";
import assert from "node:assert/strict";
import { orchardStartup } from "./startup-fixture.mjs";

test("empty storage opens a fresh orchard without a corruption or offline warning", async (t) => {
  const { el, saved } = orchardStartup(t);
  await import("../../src/main.ts");
  assert.match(el("app").innerHTML, /Your orchard saves automatically/);
  assert.doesNotMatch(el("app").innerHTML, /unreadable|Welcome back/);
  assert.equal(el("glow").textContent, "0");
  el("save").onclick();
  assert.equal(saved().savedAt, 1000);
  assert.equal(saved().glow, 0);
});
