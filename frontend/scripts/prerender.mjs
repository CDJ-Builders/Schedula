import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrEntryPath = path.join(rootDir, 'dist-ssr', 'entry-server.js');
const indexHtmlPath = path.join(distDir, 'index.html');
const appHtmlPath = path.join(distDir, 'app.html');

const template = fs.readFileSync(indexHtmlPath, 'utf8');
if (!template.includes('<!--ssr-outlet-->')) {
  throw new Error('dist/index.html is missing <!--ssr-outlet--> placeholder.');
}

const ssrModule = await import(pathToFileURL(ssrEntryPath).href);
const landingHtml = ssrModule.renderLanding();

const spaShell = template.replace('<!--ssr-outlet-->', '');
const prerenderedHtml = template.replace('<!--ssr-outlet-->', landingHtml);

fs.writeFileSync(appHtmlPath, spaShell, 'utf8');
fs.writeFileSync(indexHtmlPath, prerenderedHtml, 'utf8');

console.log('Prerendered dist/index.html and generated dist/app.html.');
