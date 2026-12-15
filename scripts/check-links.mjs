import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html not found. Run npm run build before npm run check:links.');
  process.exit(1);
}

const SOFT_BLOCK_HOSTS = new Set([
  'linkedin.com',
  'www.linkedin.com',
  'x.com',
  'www.x.com',
  'twitter.com',
  'www.twitter.com',
]);
const SOFT_BLOCK_STATUSES = new Set([401, 403, 429, 999]);
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const TIMEOUT_MS = 25_000;
const RETRIES = 3;
const CONCURRENCY = 5;

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function add(map, key, source) {
  if (!map.has(key)) map.set(key, new Set());
  map.get(key).add(source);
}

function resolveInternal(pathname) {
  const absolute = path.resolve(distDir, `.${pathname}`);
  if (absolute !== distDir && !absolute.startsWith(`${distDir}${path.sep}`)) return false;
  if (fs.existsSync(absolute) && fs.statSync(absolute).isFile()) return true;
  return fs.existsSync(path.join(absolute, 'index.html'));
}

const tagPattern = /<(a|link|script|img|source|iframe|track)\b[^>]*>/gi;
const attrPattern = /\s(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

const internalLinks = new Map();
const externalLinks = new Map();
const htmlFiles = walk(distDir).filter((file) => file.endsWith('.html'));

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const source = `/${path.relative(distDir, file).replaceAll(path.sep, '/')}`;

  for (const tagMatch of html.matchAll(tagPattern)) {
    const tagName = tagMatch[1].toLowerCase();
    const tag = tagMatch[0];

    for (const attrMatch of tag.matchAll(attrPattern)) {
      const value = (attrMatch[2] ?? attrMatch[3] ?? '').replaceAll('&amp;', '&').trim();
      if (!value || /^(#|mailto:|tel:|javascript:|data:|blob:)/i.test(value)) continue;

      if (/^https?:\/\//i.test(value)) {
        if (tagName === 'a') add(externalLinks, value, source);
        continue;
      }

      if (value.startsWith('/')) {
        let pathname = value.split(/[?#]/, 1)[0] || '/';
        try {
          pathname = decodeURIComponent(pathname);
        } catch {
          // Keep the raw pathname when it is not valid percent-encoding.
        }
        add(internalLinks, pathname, source);
      }
    }
  }
}

const missingInternal = [...internalLinks.keys()].filter((pathname) => !resolveInternal(pathname));

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function checkExternal(url) {
  const parsed = new URL(url);
  const softHost = SOFT_BLOCK_HOSTS.has(parsed.hostname.toLowerCase());
  let lastError = 'Unknown error';

  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    if (attempt > 0) await sleep(Math.min(5000, 600 * 2 ** attempt));

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      await response.body?.cancel();

      if (response.status >= 200 && response.status < 400) {
        return { url, ok: true, status: response.status, finalUrl: response.url };
      }

      if (response.status === 999 || (softHost && SOFT_BLOCK_STATUSES.has(response.status))) {
        return { url, ok: true, soft: true, status: response.status, finalUrl: response.url };
      }

      lastError = `HTTP ${response.status}`;
      if (response.status < 500 && response.status !== 429 && response.status !== 403) break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    } finally {
      clearTimeout(timer);
    }
  }

  return { url, ok: false, error: lastError };
}

const externalEntries = [...externalLinks.keys()];
const results = new Array(externalEntries.length);
let cursor = 0;

await Promise.all(
  Array.from({ length: Math.min(CONCURRENCY, externalEntries.length) }, async () => {
    while (cursor < externalEntries.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await checkExternal(externalEntries[index]);
    }
  }),
);

const failedExternal = results.filter((result) => !result.ok);
const softExternal = results.filter((result) => result.soft);
const checkedRouteCount = htmlFiles.length;

console.log(
  `Checked ${internalLinks.size} internal paths across ${checkedRouteCount} HTML files and ${externalEntries.length} external links.`,
);

if (softExternal.length) {
  console.log('\nWarnings (bot-protected hosts, treated as OK):');
  for (const result of softExternal) {
    console.log(`  ${result.status} ${result.url}`);
  }
}

if (missingInternal.length) {
  console.error('\nMissing internal targets:');
  for (const pathname of missingInternal) {
    console.error(`  ${pathname} (referenced by ${[...internalLinks.get(pathname)].join(', ')})`);
  }
}

if (failedExternal.length) {
  console.error('\nBroken external links:');
  for (const result of failedExternal) {
    console.error(`  ${result.error} ${result.url} (referenced by ${[...externalLinks.get(result.url)].join(', ')})`);
  }
}

if (missingInternal.length || failedExternal.length) {
  process.exit(1);
}

console.log('All links OK.');
