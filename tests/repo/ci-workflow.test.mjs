import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const path = new URL("../../.github/workflows/ci.yml", import.meta.url);
const read = () => readFileSync(path, "utf8");

test("the CI workflow exists", () => {
  assert.ok(existsSync(path), ".github/workflows/ci.yml is missing");
});

test("every action is pinned to a full commit SHA, with its tag in a comment", () => {
  const uses = read()
    .split("\n")
    .filter((line) => /^\s*-?\s*uses:/.test(line));
  assert.ok(uses.length > 0, "no actions found");
  for (const line of uses) {
    assert.match(
      line,
      /uses:\s*[\w.-]+\/[\w.-]+@[0-9a-f]{40}\s+#\s*v\d+\.\d+\.\d+\s*$/,
      line.trim(),
    );
  }
});

test("the default token is read-only", () => {
  const text = read();
  assert.match(text, /^permissions:\n {2}contents: read\s*$/m);
  assert.doesNotMatch(text, /:\s*write\b/, "no job may ask for write permissions");
});

test("checkout never leaves the token in the git config", () => {
  const text = read();
  const checkouts = text.match(/uses:\s*actions\/checkout@/g) ?? [];
  const persist = text.match(/persist-credentials:\s*false/g) ?? [];
  assert.ok(checkouts.length > 0);
  assert.equal(persist.length, checkouts.length);
});

test("checks run on Ubuntu and Windows, and secrets and audit jobs exist", () => {
  const text = read();
  assert.match(text, /os:\s*\[ubuntu-latest, windows-latest\]/);
  for (const step of [
    "pnpm install --frozen-lockfile",
    "pnpm -r typecheck",
    "pnpm lint",
    "pnpm format:check",
    "pnpm test",
    "pnpm audit --audit-level high",
  ]) {
    assert.ok(text.includes(step), `missing step: ${step}`);
  }
  assert.match(text, /uses:\s*gitleaks\/gitleaks-action@/);
});
