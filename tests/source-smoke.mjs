import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const htmlFiles = ['index.html', 'resume-fixer.html', 'job-application-assistant.html', 'privacy.html'];
const jsFiles = [];
function walk(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.js')) jsFiles.push(full);
  }
}
walk(path.join(root, 'assets'));
walk(path.join(root, 'functions'));
walk(path.join(root, 'tests'));
for (const file of jsFiles) {
  const { status } = await import('node:child_process').then(({ spawnSync }) => {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) throw new Error(file + ': ' + result.stderr);
    return result;
  });
  assert.equal(status, 0, file + ' parses');
}
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert.ok(html.trim().toLowerCase().endsWith('</html>'), file + ' must end with </html>');
  assert.ok(!/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html), file + ' must not contain noindex');
  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
    const ref = match[1];
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(ref)) continue;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) continue;
    const resolved = clean.startsWith('/') ? clean.slice(1) : path.join(path.dirname(file), clean);
    assert.ok(fs.existsSync(path.join(root, resolved)), file + ' references missing file ' + resolved);
  }
}
const privacy = fs.readFileSync(path.join(root, 'privacy.html'), 'utf8');
assert.ok(privacy.includes('applysaathi@gmail.com'), 'public privacy contact is present');
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
assert.ok(robots.includes('Sitemap: https://applysaathi.pages.dev/sitemap.xml'));
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
assert.ok(sitemap.includes('/resume-fixer'));
assert.ok(sitemap.includes('/job-application-assistant'));
console.log('ApplySaathi source checks passed: JavaScript syntax, HTML closing tags/references, public indexing metadata, privacy contact and sitemap.');
