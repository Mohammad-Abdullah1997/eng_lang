// PostToolUse hook (Edit|Write): formats the file Claude just changed with Prettier.
// Runs as `node <this file>` in exec form, so it needs no shell and works on Windows.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

async function main() {
  const input = JSON.parse((await readStdin()) || "{}");
  const file = input?.tool_input?.file_path;
  if (typeof file !== "string" || !existsSync(file)) return;

  const prettier = await import("prettier");
  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const ignorePath = join(projectDir, ".prettierignore");
  const info = await prettier.getFileInfo(file, {
    ignorePath: existsSync(ignorePath) ? ignorePath : undefined,
  });
  if (info.ignored || !info.inferredParser) return;

  const options = (await prettier.resolveConfig(file)) ?? {};
  const source = readFileSync(file, "utf8");
  const formatted = await prettier.format(source, { ...options, filepath: file });
  if (formatted !== source) writeFileSync(file, formatted);
}

main().catch((error) => {
  // Formatting must never block Claude's work: report and exit 0.
  process.stderr.write(`format-file hook: ${error instanceof Error ? error.message : error}\n`);
});
