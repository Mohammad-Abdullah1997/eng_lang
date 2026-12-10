import assert from "node:assert/strict";
import { test } from "node:test";

import { packageName } from "./index.ts";

test("exports its package name", () => {
  assert.equal(packageName, "@loop-english/contracts");
});
