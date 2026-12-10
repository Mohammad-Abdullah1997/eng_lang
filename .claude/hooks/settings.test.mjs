import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const settings = JSON.parse(readFileSync(new URL("../settings.json", import.meta.url), "utf8"));

test("secrets can never be read", () => {
  for (const rule of ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"]) {
    assert.ok(settings.permissions.deny.includes(rule), `missing deny rule ${rule}`);
  }
});

test("contract and migrations need approval before editing", () => {
  for (const rule of ["Edit(./packages/contracts/**)", "Edit(./packages/db/migrations/**)"]) {
    assert.ok(settings.permissions.ask.includes(rule), `missing ask rule ${rule}`);
  }
});

test("hooks run node scripts in exec form, so they work on Windows without Git Bash", () => {
  const hooks = [
    ...settings.hooks.PostToolUse.flatMap((group) => group.hooks),
    ...settings.hooks.Stop.flatMap((group) => group.hooks),
  ];
  assert.equal(hooks.length, 2);
  for (const hook of hooks) {
    assert.equal(hook.command, "node");
    assert.ok(Array.isArray(hook.args) && hook.args[0].startsWith("${CLAUDE_PROJECT_DIR}/"));
  }
  assert.equal(settings.hooks.PostToolUse[0].matcher, "Edit|Write");
});
