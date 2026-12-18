/**
 * Fails if any "[YOUR ...]" placeholder is still present in the legal config.
 * Run before every deploy:  node scripts/check-legal-placeholders.mjs
 */
import fs from "node:fs";

const files = ["lib/legal/config.ts"];
let found = 0;
for (const file of files) {
  fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (/\[YOUR /.test(line)) {
      console.log(`  ${file}:${i + 1}  ${line.trim()}`);
      found++;
    }
  });
}
if (found) {
  console.error(`\n${found} placeholder(s) still to fill before going live.`);
  process.exit(1);
}
console.log("No legal placeholders left.");
