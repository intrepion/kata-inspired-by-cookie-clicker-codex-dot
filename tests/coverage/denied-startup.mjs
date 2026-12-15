import test from "node:test";
import assert from "node:assert/strict";
import { orchardStartup } from "./startup-fixture.mjs";

test("denied reads warn at startup and denied writes do not erase a tap", async (t) => {
  const { el } = orchardStartup(t, { unavailable: true });
  await import("../../src/main.ts");
  assert.match(el("app").innerHTML, /Browser storage is unavailable/);
  el("gather").onclick();
  assert.equal(el("glow").textContent, "1");
  el("save").onclick();
  assert.match(el("status").textContent, /Could not save/);
  assert.equal(el("glow").textContent, "1");
});
