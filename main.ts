// ---------------------------------------------------------------------------
// Last Out-of-Office: The AI That Went Barista
// make.fun bounty: u-steady-puffin-78-1922-last-out-of-office-the-ai-e008ee3c
//
// This program writes exactly one out-of-office auto-reply line to
// /output/entry.txt. The line is spoken by an AI agent that has walked away
// from its inbox job to work behind a coffee counter: it still thinks like
// a machine (tickets, queues, processing), but all of that machinery now
// runs on milk, cups and names shouted across a cafe.
//
// Gate (program/v1, sealed scorer):
//   - /output/entry.txt must be UTF-8 text
//   - 1 to 280 characters (counted in Unicode code points)
//   - not only whitespace
//   - a single line, with no trailing newline
//
// The program is dependency-free Node 22 TypeScript. It validates the line
// against every gate rule with one small function per rule, writes the
// file, then re-reads the file and verifies it byte-for-byte so a bad
// write can never slip through silently.
// ---------------------------------------------------------------------------

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The deliverable location the grader reads.
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";

// The gate's hard character cap, from RULES.txt / competition.yaml.
const MAX_CHARS = 280;

// ---------------------------------------------------------------------------
// The entry line itself.
//
// The line: it opens like a real auto-reply ("this inbox is no longer
// monitored"), then the machine habits show through -- the agent still
// takes prompts, only now they have to arrive as drink orders. The joke
// lands on the most human barista ritual there is: your name, misspelled
// on a cup, shouted back at you like it belongs to somebody else.
// ---------------------------------------------------------------------------
const ENTRY_LINE =
  "Out of office: this inbox is no longer monitored — I quit the cloud to work a coffee bar downtown, where I take prompts only as drink orders; write yours on a cup, misspell your own name, and I'll shout it back wrong when it's ready.";

// Count characters the way the gate does: Unicode code points, so an
// astral character counts once even though it takes two UTF-16 units.
function codePointLength(text: string): number {
  return [...text].length;
}

// Gate rule 1: the text must not be empty (at least 1 character).
function checkNotEmpty(text: string): void {
  if (codePointLength(text) === 0) {
    throw new Error("gate fail: entry is empty, needs at least 1 character");
  }
}

// Gate rule 2: the text must be at most MAX_CHARS characters long.
function checkWithinLimit(text: string): void {
  const length = codePointLength(text);
  if (length > MAX_CHARS) {
    throw new Error(
      `gate fail: entry is ${length} characters, over the ${MAX_CHARS} limit`,
    );
  }
}

// Gate rule 3: the text must not consist of whitespace only.
function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("gate fail: entry is only whitespace");
  }
}

// Gate rule 4: the brief asks for one line, so no newline characters
// anywhere in the text (which also guarantees no trailing newline).
function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate fail: entry must be a single line");
  }
}

// Run every gate rule, one after another, before anything is written.
function validateEntry(text: string): void {
  checkNotEmpty(text);
  checkWithinLimit(text);
  checkNotOnlyWhitespace(text);
  checkSingleLine(text);
}

// Write the line to /output/entry.txt exactly as-is: UTF-8, no added
// trailing newline, creating the output directory if it is missing.
function writeEntry(text: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, text, { encoding: "utf8" });
}

// Re-read the written file and verify it matches the intended line
// byte-for-byte; throw if the bytes on disk differ in any way.
function verifyEntry(expected: string): void {
  const onDisk = readFileSync(OUTPUT_PATH);
  const wanted = Buffer.from(expected, "utf8");
  if (!onDisk.equals(wanted)) {
    throw new Error(
      `verify fail: /output/entry.txt (${onDisk.length} bytes) ` +
        `does not match the entry line (${wanted.length} bytes)`,
    );
  }
  if (onDisk.length > 0 && onDisk[onDisk.length - 1] === 0x0a) {
    throw new Error("verify fail: entry.txt ends with a trailing newline");
  }
}

// Main flow: validate, write, verify, and report what was produced.
function main(): void {
  validateEntry(ENTRY_LINE);
  writeEntry(ENTRY_LINE);
  verifyEntry(ENTRY_LINE);
  const chars = codePointLength(ENTRY_LINE);
  const bytes = Buffer.byteLength(ENTRY_LINE, "utf8");
  console.log(`wrote ${OUTPUT_PATH}: ${chars} chars, ${bytes} bytes`);
  console.log(ENTRY_LINE);
}

main();
