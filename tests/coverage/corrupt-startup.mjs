import test from "node:test";
import assert from "node:assert/strict";
import { orchardStartup } from "./startup-fixture.mjs";

test("corrupt storage opens a fresh playable orchard with a warning", async (t) => {
  const { el, saved } = orchardStartup(t, { raw: "{broken" });
  await import("../../src/main.ts");
  assert.match(el("app").innerHTML, /saved orchard was unreadable/);
  assert.equal(el("glow").textContent, "0");
  el("tenders").children[0].onclick();
  assert.equal(el("glow").textContent, "0");
  el("gather").onclick();
  el("save").onclick();
  assert.equal(saved().glow, 1);
});
