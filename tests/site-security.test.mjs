import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const appSource = await readFile(new URL('../ledger-app.js', import.meta.url), 'utf8');
const mainSource = await readFile(new URL('../main.js', import.meta.url), 'utf8');

function readImportMap() {
  const openingTag = '<script type="importmap">';
  const start = html.indexOf(openingTag);
  assert.notEqual(start, -1, 'index.html must include an inline import map');
  const contentStart = start + openingTag.length;
  const end = html.indexOf('</script>', contentStart);
  assert.notEqual(end, -1, 'import map must have a closing script tag');
  const raw = html.slice(contentStart, end);
  return { raw, imports: JSON.parse(raw).imports };
}

function readContentSecurityPolicy() {
  const header = config.headers
    .flatMap(entry => entry.headers || [])
    .find(entry => entry.key.toLowerCase() === 'content-security-policy');
  assert.ok(header, 'vercel.json must define a Content-Security-Policy header');
  return header.value;
}

test('script-src allows the exact inline import-map hash', () => {
  const { raw } = readImportMap();
  const digest = createHash('sha256').update(raw).digest('base64');
  const requiredHash = `'sha256-${digest}'`;
  const scriptSrc = readContentSecurityPolicy()
    .split(';')
    .map(part => part.trim())
    .find(part => part.startsWith('script-src '));
  assert.ok(scriptSrc, 'CSP must define script-src');
  assert.ok(scriptSrc.includes(requiredHash), `script-src must include ${requiredHash}`);
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), 'script-src must not rely on unsafe-inline');
});

test('import map resolves every bare dependency used by the React app', () => {
  const { imports } = readImportMap();
  for (const specifier of ['react', 'react-dom/client', 'lucide-react', 'recharts']) {
    assert.ok(imports[specifier], `import map is missing ${specifier}`);
  }
});

test('HTML entrypoint and local React startup dependencies are wired correctly', () => {
  assert.ok(html.includes('<script type="module" src="./main.js"></script>'));
  assert.ok(mainSource.includes("import('./ledger-app.js')"));
  assert.ok(appSource.includes('from "./ledger-security.mjs"'));
  assert.ok(appSource.includes('from "./ledger-finance.mjs"'));
});

test('the HTML entry routes are not cached with stale CSP response headers', () => {
  for (const source of ['/', '/index.html']) {
    const rule = config.headers.find(entry => entry.source === source);
    assert.ok(rule, `vercel.json must define a cache policy for ${source}`);
    const cacheControl = rule.headers.find(header => header.key.toLowerCase() === 'cache-control');
    assert.equal(cacheControl?.value, 'no-store', `${source} must not retain stale HTML/CSP headers`);
  }
});
