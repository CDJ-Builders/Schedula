import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const srcDir = path.join(frontendRoot, 'src');
const MAX_IMPORTANT = 932;

function walkCss(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkCss(full));
    else if (entry.isFile() && entry.name.endsWith('.css')) results.push(full);
  }
  return results;
}

const cssFiles = walkCss(srcDir);
let importantCount = 0;
const outlineViolations = [];

for (const file of cssFiles) {
  const rel = path.relative(frontendRoot, file).replaceAll('\\', '/');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    importantCount += (line.match(/!important/g) || []).length;
    if (/outline:\s*(?:none|0)\b/i.test(line)) {
      outlineViolations.push(`${rel}:${String(idx + 1)}: ${line.trim()}`);
    }
  });
}

const errors = [];
if (importantCount > MAX_IMPORTANT) {
  errors.push(`!important count ${String(importantCount)} exceeds ratchet ${String(MAX_IMPORTANT)}`);
}
if (outlineViolations.length) {
  errors.push(...outlineViolations);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(
  `CSS checks passed (${String(cssFiles.length)} stylesheets, ${String(importantCount)} !important <= ${String(MAX_IMPORTANT)}, 0 outline:none/0).`,
);
