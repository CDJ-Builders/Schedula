import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const distDir = path.join(frontendRoot, 'dist');
const allowedHostsPath = path.resolve(frontendRoot, '../scripts/allowed-hosts.txt');

const allowedHosts = new Set([
  'www.w3.org',
  'localhost',
  '127.0.0.1',
  ...(fs.existsSync(allowedHostsPath)
    ? fs
        .readFileSync(allowedHostsPath, 'utf8')
        .split(/\r?\n/)
        .map((line) => line.trim().toLowerCase())
        .filter(Boolean)
    : []),
]);

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full));
    else if (entry.isFile() && /\.(html|css|js)$/i.test(entry.name)) results.push(full);
  }
  return results;
}

const files = walk(distDir);
const violations = [];

for (const file of files) {
  const rel = path.relative(distDir, file).replaceAll('\\', '/');
  const source = fs.readFileSync(file, 'utf8');
  const isVendoredChunk = /(?:react-vendor-|query-|exceljs|html2canvas|wink)/i.test(rel);
  // Bundled third-party packages contain license, XML namespace, and error-decoder doc URLs; inspect network loaders only.
  const candidates = isVendoredChunk
    ? [
        ...source.matchAll(
          /(?:fetch|import|Worker|sendBeacon|open)\s*\(?\s*["'`](https?:\/\/[^\s"'<>`)}]+)/gi,
        ),
      ].map((m) => m[1])
    : [...source.matchAll(/https?:\/\/[^\s"'<>`)}]+/gi)].map((m) => m[0]);

  for (const candidate of candidates) {
    try {
      const host = new URL(candidate.replace(/[),.;]+$/, '')).hostname.toLowerCase();
      if (!allowedHosts.has(host)) {
        violations.push(`${rel}: ${host}`);
      }
    } catch {
      // Ignore malformed URL-like string fragments
    }
  }
}

const pkgSource = fs.readFileSync(path.join(frontendRoot, 'package.json'), 'utf8');
if (
  /hotjar|clarity|logrocket|rrweb|fullstory|smartlook|mouseflow|posthog|sentry|@vercel\/(analytics|speed-insights)|mixpanel|amplitude|heap|gtag/i.test(
    pkgSource,
  )
) {
  violations.push('package.json: tracking dependency');
}

if (violations.length) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log(`Third-party check passed (${String(files.length)} dist files scanned).`);
