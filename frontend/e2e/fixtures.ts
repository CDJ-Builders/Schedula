import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const allowedHostsPath = path.resolve(import.meta.dirname, '../../scripts/allowed-hosts.txt');
const allowedHosts = new Set([
  'localhost',
  '127.0.0.1',
  'www.w3.org',
  ...(fs.existsSync(allowedHostsPath)
    ? fs
        .readFileSync(allowedHostsPath, 'utf8')
        .split(/\r?\n/)
        .map((line) => line.trim().toLowerCase())
        .filter(Boolean)
    : []),
]);

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`Console error: ${msg.text()}`);
      }
    });

    page.on('pageerror', (err) => {
      errors.push(`Uncaught exception: ${err.message}`);
    });

    page.on('response', (res) => {
      const url = res.url();
      if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
        if (res.status() >= 500) {
          errors.push(`5xx response (${String(res.status())}) for ${url}`);
        }
      }
    });

    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('http://') || url.startsWith('https://')) {
        const host = new URL(url).hostname.toLowerCase();
        if (!allowedHosts.has(host)) {
          errors.push(`Disallowed outbound request host: ${host} (${url})`);
        }
      }
    });

    await page.addInitScript(() => {
      window.addEventListener('securitypolicyviolation', (event) => {
        (window as unknown as { __cspViolations?: string[] }).__cspViolations ??= [];
        (window as unknown as { __cspViolations: string[] }).__cspViolations.push(
          `${event.violatedDirective}: ${event.blockedURI}`,
        );
      });
    });

    await use(page);

    const cspViolations = await page
      .evaluate(() => (window as unknown as { __cspViolations?: string[] }).__cspViolations || [])
      .catch(() => [] as string[]);
    for (const violation of cspViolations) {
      errors.push(`CSP violation: ${violation}`);
    }

    expect(errors, `Runtime page errors detected:\n${errors.join('\n')}`).toEqual([]);
  },
});

export { expect };
