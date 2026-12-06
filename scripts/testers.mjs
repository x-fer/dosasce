// Checks that every tester.py of the newest year also works as its Kontestis checker. Exits 1 on any problem.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ASSETS = join(import.meta.dirname, "..", "public/problem-assets");
// Kontestis runs checkers on Debian bookworm (Python 3.11) with a 30 s limit.
const PYTHON_FEATURE_VERSION = "(3, 11)";
const TIME_LIMIT_MS = 30_000;
const VERDICT = /^(ac|accepted|wa|wrong_answer|custom:partial:\d+(\.\d+)?)$/i;

const year = readdirSync(ASSETS)
  .filter((name) => /^\d{4}$/.test(name))
  .sort()
  .at(-1);
const problems = [];

const python = (args, input) =>
  spawnSync("python3", args, {
    input,
    timeout: TIME_LIMIT_MS,
    encoding: "utf8",
  });

// Same framing as the Kontestis evaluator: separator, input, expected output, answer, each followed by "\n".
const frame = (input, answer) => {
  const separator = `[${randomBytes(16).toString("hex")}]\n`;
  return [
    separator,
    input,
    "\n",
    separator,
    "dummy\n",
    separator,
    answer,
    "\n",
    separator,
  ].join("");
};

for (const task of readdirSync(join(ASSETS, year))) {
  const dir = join(ASSETS, year, task);
  const tester = join(dir, "tester.py");
  if (!existsSync(tester)) continue;
  const name = `${year}/${task}/tester.py`;
  const inputPath = join(dir, "input.txt");
  if (!existsSync(inputPath)) {
    problems.push(`${name}: no input.txt next to it`);
    continue;
  }

  const syntax = python([
    "-c",
    `import ast, sys; ast.parse(open(sys.argv[1], encoding="utf-8").read(), feature_version=${PYTHON_FEATURE_VERSION})`,
    tester,
  ]);
  if (syntax.status !== 0) {
    problems.push(`${name}: not valid Python 3.11\n${syntax.stderr.trim()}`);
    continue;
  }

  const input = readFileSync(inputPath, "utf8");
  for (const [label, answer] of [
    ["empty answer", ""],
    ["garbage answer", "x\n-1 ½\n"],
  ]) {
    const run = python([tester], frame(input, answer));
    const stdout = (run.stdout ?? "").trim();
    if (run.error?.code === "ETIMEDOUT")
      problems.push(`${name} (${label}): over ${TIME_LIMIT_MS / 1000} s`);
    else if (run.status !== 0)
      problems.push(
        `${name} (${label}): exit code ${run.status}, Kontestis shows an evaluation error\n${(run.stderr || stdout).trim()}`,
      );
    else if (!VERDICT.test(stdout))
      problems.push(
        `${name} (${label}): printed "${stdout.slice(0, 200)}", expected wa or custom:partial:<0..1>`,
      );
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n\n"));
  process.exit(1);
}
console.log(`Testers of ${year} work as Kontestis checkers.`);
