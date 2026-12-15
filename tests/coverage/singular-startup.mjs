import test from "node:test";
import assert from "node:assert/strict";
import { fresh } from "../../src/economy.ts";
import { orchardStartup } from "./startup-fixture.mjs";

test("restores a recent save and presents one tender and one ember in singular form", async (t) => {
  const season = { ...fresh(1000), glow: 15, run: 5000, lifetime: 5000 };
  const { el, saved } = orchardStartup(t, { raw: JSON.stringify(season) });
  await import("../../src/main.ts");
  assert.equal(el("status").textContent, "Welcome back to your orchard.");
  el("tenders").children[0].onclick();
  assert.equal(el("tender-total").textContent, "1 tender");
  assert.equal(el("prestige-progress").textContent, "Ready to keep 1 new ember.");
  el("rekindle").onclick();
  assert.ok(el("confirm").open);
  assert.match(el("exchange").textContent, /^Keep 1 new ember, for a total of 1\./);
  assert.equal(saved().seasons, 0);
});
