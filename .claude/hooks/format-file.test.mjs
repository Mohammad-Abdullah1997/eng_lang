import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./format-file.mjs", import.meta.url));

function runHook(input) {
  return spawnSync(process.execPath, [script], { input: JSON.stringify(input), encoding: "utf8" });
}

test("formats the file named in tool_input.file_path", () => {
  const dir = mkdtempSync(join(tmpdir(), "fmt-"));
  const file = join(dir, "messy.ts");
  writeFileSync(file, "const   a={b:1}\n");
  const result = runHook({ tool_name: "Write", tool_input: { file_path: file } });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(file, "utf8"), "const a = { b: 1 };\n");
});

test("does nothing and exits 0 when there is no file path", () => {
  const result = runHook({ tool_name: "Edit", tool_input: {} });
  assert.equal(result.status, 0, result.stderr);
});

test("leaves files Prettier cannot parse unchanged", () => {
  const dir = mkdtempSync(join(tmpdir(), "fmt-"));
  const file = join(dir, "notes.unknownext");
  writeFileSync(file, "keep   as   is");
  const result = runHook({ tool_name: "Write", tool_input: { file_path: file } });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(file, "utf8"), "keep   as   is");
});
