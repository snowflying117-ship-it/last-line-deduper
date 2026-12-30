// Keep one copy of every distinct line: the last occurrence, in order.
// Byte-exact comparison via latin1 keys (one char per byte), so a BOM or
// any other byte sequence is preserved exactly. Lines end at LF only.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((n) => n.endsWith(".in"));
const data = readFileSync(join(inputDir, name));

// Split into line ranges without copying: [start, end) excluding the LF.
const ranges = [];
let start = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    ranges.push([start, i]);
    start = i + 1;
  }
}
if (start < data.length) ranges.push([start, data.length]);

// Walk from the end; the first time a line is seen from behind is its
// last occurrence. Collect those ranges, then flip back to file order.
const seen = new Set();
const kept = [];
for (let i = ranges.length - 1; i >= 0; i--) {
  const [s, e] = ranges[i];
  const key = data.toString("latin1", s, e);
  if (!seen.has(key)) {
    seen.add(key);
    kept.push(ranges[i]);
  }
}
kept.reverse();

const newline = Buffer.from([10]);
const parts = [];
for (const [s, e] of kept) {
  parts.push(data.subarray(s, e), newline);
}
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), Buffer.concat(parts));
