import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const assetsDir = path.join(distDir, 'assets');

const ADMIN_MARKERS = ['__SCHEDULA_ADMIN_ONLY_BUNDLE__', 'src/admin/'];
const publicHtmlFiles = ['index.html', 'app.html'];
const errors = [];
const checkedAssets = new Set();

for (const htmlFile of publicHtmlFiles) {
  const htmlPath = path.join(distDir, htmlFile);
  if (!fs.existsSync(htmlPath)) {
    errors.push(`Missing ${htmlFile} in dist/`);
    continue;
  }
  const html = fs.readFileSync(htmlPath, 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="\/assets\/([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (checkedAssets.has(ref)) continue;
    checkedAssets.add(ref);
    const fullPath = path.join(assetsDir, ref);
    if (!fs.existsSync(fullPath)) continue;
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const marker of ADMIN_MARKERS) {
      if (content.includes(marker)) {
        errors.push(`Admin marker "${marker}" leaked into public asset ${ref} (referenced by ${htmlFile})`);
      }
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Public bundle isolation passed (${checkedAssets.size} public assets checked).`);
