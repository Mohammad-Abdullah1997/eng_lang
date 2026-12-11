import assert from "node:assert/strict";
import { test } from "node:test";

import { EnvError, loadEnv } from "./env.ts";

test("returns the values of every variable in the spec", () => {
  const env = loadEnv({ HOST: {}, PORT: {} }, { HOST: "0.0.0.0", PORT: "3000" });
  assert.deepEqual({ ...env }, { HOST: "0.0.0.0", PORT: "3000" });
});

test("returns only the variables named in the spec", () => {
  const env = loadEnv({ HOST: {} }, { HOST: "h", OTHER_SECRET: "s3cr3t" });
  assert.deepEqual(Object.keys(env), ["HOST"]);
});

test("names every missing variable in one error, in spec order", () => {
  assert.throws(
    () => loadEnv({ A: {}, B: {}, C: {} }, { B: "present" }),
    (error: unknown) => {
      assert.ok(error instanceof EnvError);
      assert.deepEqual(error.missing, ["A", "C"]);
      assert.match(error.message, /Missing required environment variables: A, C\./);
      return true;
    },
  );
});

test("uses the singular form for one missing variable", () => {
  assert.throws(() => loadEnv({ A: {} }, {}), /Missing required environment variable: A\. Set it/);
});

test("treats empty and whitespace-only values as missing", () => {
  assert.throws(
    () => loadEnv({ A: {}, B: {} }, { A: "", B: "   " }),
    (error: unknown) => error instanceof EnvError && error.missing.join() === "A,B",
  );
});

test("never puts values in the error message", () => {
  const sensitive = "value-that-must-not-be-logged";
  assert.throws(
    () => loadEnv({ API_KEY: {}, DATABASE_URL: {} }, { API_KEY: sensitive }),
    (error: unknown) => {
      assert.ok(error instanceof EnvError);
      assert.ok(!error.message.includes(sensitive));
      assert.ok(!String(error.stack).includes(sensitive));
      return true;
    },
  );
});

test("uses the default when a variable is unset or blank", () => {
  const env = loadEnv({ PORT: { default: "3000" }, HOST: { default: "0.0.0.0" } }, { HOST: " " });
  assert.equal(env.PORT, "3000");
  assert.equal(env.HOST, "0.0.0.0");
});

test("leaves an optional variable without a default undefined", () => {
  const env = loadEnv({ SENTRY_DSN: { required: false } }, {});
  assert.equal(env.SENTRY_DSN, undefined);
});

test("returns a frozen object", () => {
  const env = loadEnv({ A: {} }, { A: "1" });
  assert.ok(Object.isFrozen(env));
});

test("reads process.env by default", () => {
  process.env["LOOP_ENGLISH_ENV_TEST"] = "from-process";
  try {
    assert.equal(loadEnv({ LOOP_ENGLISH_ENV_TEST: {} }).LOOP_ENGLISH_ENV_TEST, "from-process");
  } finally {
    delete process.env["LOOP_ENGLISH_ENV_TEST"];
  }
});
