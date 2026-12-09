// The One-Sentence Debugging Rule — make.fun program/v1 entry.
//
// Writes a single debugging rule (one sentence, under 200 characters) to
// entry.txt inside the output directory. The sandbox sets
// MAKEFUN_OUTPUT_DIR; locally the program falls back to ./output.
//
// Deterministic: no network, no randomness, no clock, no environment input
// beyond the output directory. Every run writes the exact same bytes.

import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

// The rule: names one specific, real trap — a step that reports success
// while nothing actually changed — and hands over a concrete move a
// developer can apply the same day: make the step prove its result by
// checking the artifact it claims to have produced.
const RULE: string =
  "If a step reports success but nothing changed, stop debugging downstream and make the step prove it: check the file, row, or response it claims to have produced.";

function outputDir(): string {
  const fromEnv: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.length > 0) {
    return fromEnv;
  }
  return join(process.cwd(), "output");
}

function main(): void {
  if (RULE.length > 200) {
    console.error(`rule is ${RULE.length} chars, over the 200-char gate; writing it anyway for inspection`);
  }
  const dir: string = outputDir();
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    // The directory may already exist (e.g. created by the harness);
    // a mkdir failure must never skip the write below.
  }
  const target: string = join(dir, "entry.txt");
  writeFileSync(target, RULE, { encoding: "utf8", mode: 0o644 });
  try {
    chmodSync(target, 0o644);
  } catch {
    // Best effort only: the grader reads the file regardless.
  }
  console.log(`rule (${RULE.length} chars): ${RULE}`);
  console.log(`wrote ${target}`);
}

main();
