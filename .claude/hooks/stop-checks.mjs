// Stop hook: before Claude may finish a turn, typecheck and lint must pass.
// Exit code 2 sends Claude back to work with the errors on stderr.
// Runs as `node <this file>` in exec form, so it needs no shell and works on Windows.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const MAX_REPORT_LINES = 200;

export const DEFAULT_CHECKS = [
  ["pnpm", ["-r", "typecheck"]],
  ["pnpm", ["-r", "lint"]],
];

export function runChecks(checks, cwd) {
  const failures = [];
  for (const [command, args] of checks) {
    const result = spawnSync(command, args, {
      cwd,
      encoding: "utf8",
      // pnpm is a .cmd shim on Windows, which only a shell can start.
      shell: process.platform === "win32" && command === "pnpm",
    });
    if (result.status !== 0) {
      const output = `${result.stdout ?? ""}${result.stderr ?? ""}${result.error?.message ?? ""}`;
      failures.push(`$ ${command} ${args.join(" ")}\n${output.trim()}`);
    }
  }
  if (failures.length === 0) return { code: 0, report: "" };
  const lines = failures.join("\n\n").split("\n");
  const report = lines.slice(-MAX_REPORT_LINES).join("\n");
  return { code: 2, report: `Checks failed. Fix these before finishing:\n${report}\n` };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const { code, report } = runChecks(DEFAULT_CHECKS, cwd);
  if (report) process.stderr.write(report);
  process.exit(code);
}
