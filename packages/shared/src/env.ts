/**
 * Reads configuration from environment variables and fails fast.
 *
 * Every app calls `loadEnv` once at start-up. If a required variable is
 * missing or blank, it throws an `EnvError` that names every missing
 * variable at once. Error messages contain variable names only, never
 * values, so they are safe to log (NFR-10).
 */

export interface EnvVarSpec {
  /** Defaults to true. An optional variable without a default may be undefined. */
  readonly required?: boolean;
  /** Used when the variable is unset or blank. A variable with a default is never missing. */
  readonly default?: string;
}

export type EnvSpec = Readonly<Record<string, EnvVarSpec>>;

type ValueOf<S extends EnvVarSpec> = S extends { readonly default: string }
  ? string
  : S extends { readonly required: false }
    ? string | undefined
    : string;

export type Env<T extends EnvSpec> = { readonly [K in keyof T]: ValueOf<T[K]> };

export class EnvError extends Error {
  readonly missing: readonly string[];

  constructor(missing: readonly string[]) {
    super(
      `Missing required environment variable${missing.length === 1 ? "" : "s"}: ` +
        `${missing.join(", ")}. Set ${missing.length === 1 ? "it" : "them"} in the ` +
        "environment or in .env (see .env.example).",
    );
    this.name = "EnvError";
    this.missing = Object.freeze([...missing]);
  }
}

function isBlank(value: string | undefined): value is undefined {
  return value === undefined || value.trim() === "";
}

export function loadEnv<const T extends EnvSpec>(
  spec: T,
  source: Readonly<Record<string, string | undefined>> = process.env,
): Env<T> {
  const values: Record<string, string | undefined> = {};
  const missing: string[] = [];

  for (const [name, rule] of Object.entries(spec)) {
    const raw = source[name];
    if (!isBlank(raw)) {
      values[name] = raw;
    } else if (rule.default !== undefined) {
      values[name] = rule.default;
    } else if (rule.required === false) {
      values[name] = undefined;
    } else {
      missing.push(name);
    }
  }

  if (missing.length > 0) {
    throw new EnvError(missing);
  }
  return Object.freeze(values) as Env<T>;
}
