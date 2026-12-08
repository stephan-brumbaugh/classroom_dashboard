import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import test from 'node:test';

const output = new URL('../docs/', import.meta.url);
const html = await readFile(new URL('index.html', output), 'utf8');
const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);

test('built page works beneath a GitHub repository subpath', async () => {
  assert.ok(assets.some(a => a.endsWith('.js')));
  assert.ok(assets.some(a => a.endsWith('.css')));
  for (const asset of assets) {
    assert.ok(asset.startsWith('./'), `Asset must be relative: ${asset}`);
    await access(new URL(asset, output));
    const deployed = new URL(asset, 'https://example.github.io/classroom-dashboard/');
    assert.ok(deployed.pathname.startsWith('/classroom-dashboard/'));
  }
  await access(new URL('.nojekyll', output));
  await access(new URL('sample-schedule.csv', output));
});

test('built CSS retains older classroom-panel layout fallbacks', async () => {
  const files = (await readdir(new URL('assets/', output))).filter(f => f.endsWith('.css'));
  const css = (await Promise.all(files.map(f => readFile(new URL(`assets/${f}`, output), 'utf8')))).join('\n');
  assert.match(css, /height:100vh/);
  assert.match(css, /height:100dvh/);
  const conditions = [...css.matchAll(/@media\s*([^{]+)/g)].map(m => m[1]);
  assert.ok(conditions.some(c => /min-width:\s*1001px/.test(c)));
  assert.ok(conditions.some(c => /max-width:\s*700px/.test(c)));
  for (const condition of conditions) assert.doesNotMatch(condition, /[<>]=?/);
});

test('release contains no original account, schedule, or hosting configuration', async () => {
  const files = (await readdir(new URL('assets/', output))).filter(f => f.endsWith('.js'));
  const js = (await Promise.all(files.map(f => readFile(new URL(`assets/${f}`, output), 'utf8')))).join('\n');
  assert.doesNotMatch(js, /1E_k3tYofZ8ZgYZ4z6qB0M0YDhSU3ni1eKXm8y4jKTmI|sbrumbaugh502177|appgprj_|piperschools\.us/);
});


test('single-file copy has bundled classic JavaScript and no external UI assets', async () => {
  const standalone = await readFile(new URL('../Classroom_Dashboard.html', import.meta.url), 'utf8');
  assert.match(standalone, /<div id="root"><\/div>/);
  assert.match(standalone, /<style>/);
  assert.match(standalone, /<script>/);
  assert.doesNotMatch(standalone, /<script[^>]+(?:src=|type="module")/);
  assert.doesNotMatch(standalone, /<link[^>]+rel="stylesheet"/);
  const script = standalone.slice(standalone.indexOf('<script>') + 8, standalone.lastIndexOf('</script>'));
  new Function(script); // Parse as a classic script, as file:// will execute it.
  assert.doesNotMatch(script, /import\s*\(/);
  assert.doesNotMatch(script, /process\.env/);
});
