'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const MAX_IMPORTANT = 932; // Ratchet: down from 957 baseline; lower as themes/dark.css is further tokenized.

function walkCss(dir) {
  const res = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) res.push(...walkCss(full));
    else if (entry.isFile() && entry.name.endsWith('.css')) res.push(full);
  }
  return res;
}

const cssFiles = [...walkCss(path.join(root, 'frontend/css')), path.join(root, 'admin/admin.css')];
let importantCount = 0;
const outlineViolations = [];

for (const file of cssFiles) {
  const rel = path.relative(root, file).replaceAll('\\', '/');
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    importantCount += (line.match(/!important/g) || []).length;
    if (/outline:\s*(?:none|0)\b/i.test(line)) {
      outlineViolations.push(`${rel}:${idx + 1}: ${line.trim()}`);
    }
  });
}

// Verify every HTML <link rel="stylesheet"> resolves to an existing file.
const htmlFiles = [
  path.join(root, 'index.html'),
  path.join(root, '404.html'),
  ...fs.readdirSync(path.join(root, 'pages')).filter(f => f.endsWith('.html')).map(f => path.join(root, 'pages', f)),
  path.join(root, 'admin/index.html')
];
const missingLinks = [];
for (const html of htmlFiles) {
  const content = fs.readFileSync(html, 'utf8');
  for (const m of content.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/gi)) {
    const href = m[1].split('?')[0];
    const resolved = path.resolve(path.dirname(html), href);
    if (!fs.existsSync(resolved)) {
      missingLinks.push(`${path.relative(root, html).replaceAll('\\', '/')}: missing ${href}`);
    }
  }
}

const errors = [];
if (importantCount > MAX_IMPORTANT) {
  errors.push(`!important count ${importantCount} exceeds ratchet ${MAX_IMPORTANT}`);
}
if (missingLinks.length) {
  errors.push(...missingLinks);
}
if (outlineViolations.length) {
  errors.push(...outlineViolations);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`CSS checks passed (${cssFiles.length} stylesheets, ${importantCount} !important <= ${MAX_IMPORTANT}, ${outlineViolations.length} outline:none/0, 0 broken stylesheet links).`);
