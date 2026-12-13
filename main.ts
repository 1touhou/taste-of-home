import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const line =
  "Mum's glossy tomato-and-egg noodles taste like home: fry the eggs first till their edges lace crisp, then the tomatoes, plus a spoon of sugar she swears is 'for Dad's blood pressure.'";

// Gate: 1-200 characters, not only whitespace, no control characters.
if (line.length < 1 || line.length > 200) {
  throw new Error(`line must be 1-200 characters, got ${line.length}`);
}
if (line.trim().length === 0) {
  throw new Error("line must not be only whitespace");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  throw new Error("line must not contain control characters");
}

// Topic gate: the line must name a dish and a concrete cooking trick.
const dishWords = ["noodles", "tomato", "egg"];
const trickWords = ["fry", "crisp", "spoon of sugar"];
for (const word of [...dishWords, ...trickWords]) {
  if (!line.toLowerCase().includes(word)) {
    throw new Error(`line is missing required topic word: ${word}`);
  }
}

// The entry is exactly one line: no embedded newline, no padded edges,
// and no doubled spaces that would read as a list rather than an utterance.
if (line.includes("\n") || line !== line.trim() || line.includes("  ")) {
  throw new Error("line must be a single unpadded line with single spaces");
}

const output = process.env.OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(output), { recursive: true });
const payload = Buffer.from(line + "\n", "utf8");
writeFileSync(output, payload);

// Read back and verify the exact bytes landed, so a truncated or
// re-encoded write fails loudly instead of reaching the judge.
const written = readFileSync(output);
if (!written.equals(payload)) {
  throw new Error(
    `read-back mismatch: wrote ${payload.length} bytes, read ${written.length}`,
  );
}
console.log(`wrote ${line.length} characters to ${output}`);
