import assert from "node:assert/strict";
import { test } from "node:test";

import { runChecks } from "./stop-checks.mjs";

const node = process.execPath;

test("returns 0 when every check passes", () => {
  const result = runChecks([[node, ["-e", "process.exit(0)"]]], process.cwd());
  assert.equal(result.code, 0);
});

test("returns 2 and the failing output when a check fails", () => {
  const failing = [node, ["-e", "console.error('error TS2322: bad type'); process.exit(1)"]];
  const result = runChecks([[node, ["-e", "process.exit(0)"]], failing], process.cwd());
  assert.equal(result.code, 2);
  assert.match(result.report, /error TS2322: bad type/);
});
