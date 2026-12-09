import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const assetsDir = path.join(distDir, 'assets');

const MAX_LANDING_JS_GZIP = 120 * 1024;
const MAX_LANDING_CSS_GZIP = 30 * 1024;
const MAX_VENDOR_JS_GZIP = 150 * 1024;
const MAX_ROUTE_JS_GZIP = 100 * 1024;
const HEAVY_LIB_MARKERS = ['exceljs', 'html2canvas', 'wink-nlp', 'wink-eng-lite-web-model'];

function gzipSize(filePath) {
  return zlib.gzipSync(fs.readFileSync(filePath)).length;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

if (!fs.existsSync(assetsDir)) {
  throw new Error('dist/assets does not exist. Run npm run build first.');
}

const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const entryAssets = [...indexHtml.matchAll(/(?:src|href)="\/assets\/([^"]+)"/g)].map((m) => m[1]);
const errors = [];

let landingJsBytes = 0;
let landingCssBytes = 0;

for (const asset of entryAssets) {
  const fullPath = path.join(assetsDir, asset);
  if (!fs.existsSync(fullPath)) continue;
  const gz = gzipSize(fullPath);
  if (asset.endsWith('.js')) {
    landingJsBytes += gz;
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const marker of HEAVY_LIB_MARKERS) {
      if (content.includes(marker)) {
        errors.push(`Heavy library marker "${marker}" found in initial/entry chunk ${asset}`);
      }
    }
  } else if (asset.endsWith('.css')) {
    landingCssBytes += gz;
  }
}

if (landingJsBytes > MAX_LANDING_JS_GZIP) {
  errors.push(`Landing initial JS ${formatKb(landingJsBytes)} exceeds ${formatKb(MAX_LANDING_JS_GZIP)} gzip`);
}
if (landingCssBytes > MAX_LANDING_CSS_GZIP) {
  errors.push(`Landing initial CSS ${formatKb(landingCssBytes)} exceeds ${formatKb(MAX_LANDING_CSS_GZIP)} gzip`);
}

for (const file of fs.readdirSync(assetsDir)) {
  if (!file.endsWith('.js')) continue;
  const fullPath = path.join(assetsDir, file);
  const gz = gzipSize(fullPath);
  const isVendor = file.startsWith('react-vendor-') || file.startsWith('query-');
  const isHeavyLazy = HEAVY_LIB_MARKERS.some((m) => file.toLowerCase().includes(m.split('-')[0] || m));
  if (isVendor && gz > MAX_VENDOR_JS_GZIP) {
    errors.push(`Vendor chunk ${file} (${formatKb(gz)}) exceeds ${formatKb(MAX_VENDOR_JS_GZIP)} gzip`);
  } else if (!isVendor && !isHeavyLazy && !entryAssets.includes(file) && gz > MAX_ROUTE_JS_GZIP) {
    errors.push(`Route chunk ${file} (${formatKb(gz)}) exceeds ${formatKb(MAX_ROUTE_JS_GZIP)} gzip`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(
  `Bundle size checks passed (landing JS: ${formatKb(landingJsBytes)} gzip, landing CSS: ${formatKb(landingCssBytes)} gzip).`,
);
