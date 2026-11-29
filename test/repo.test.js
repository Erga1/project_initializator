const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

test('root CI workflow checks supported Node versions and the published tarball', () => {
  const ci = read(path.join('.github', 'workflows', 'ci.yml'));
  for (const version of ['18.17', '20', '22']) {
    assert.ok(ci.includes(`'${version}'`), `CI must test Node ${version}`);
  }
  assert.match(ci, /npm ci/);
  assert.match(ci, /npm run check/);
  assert.match(ci, /npm pack --json/);
  assert.match(ci, /Missing from tarball/);
  assert.match(ci, /init-proj" --list/);
});

test('root publish workflow publishes from main with npm OIDC trusted publishing', () => {
  const publish = read(path.join('.github', 'workflows', 'publish.yml'));
  assert.match(publish, /branches: \[main\]/);
  for (const changedPath of ['bin/**', 'templates/**', 'scripts/**', 'package.json']) {
    assert.ok(publish.includes(changedPath), `missing path filter: ${changedPath}`);
  }
  assert.match(publish, /type: choice/);
  assert.match(publish, /id-token: write/);
  assert.match(publish, /contents: write/);
  assert.match(publish, /actions\/checkout@v6/);
  assert.match(publish, /actions\/setup-node@v6/);
  assert.match(publish, /node-version: '24'/);
  assert.match(publish, /11\.5\.1/);
  assert.match(publish, /npm test/);
  assert.match(publish, /node scripts\/sync-templates-meta\.cjs/);
  assert.match(publish, /newTemplates\.length \? 'minor' : 'patch'/);
  assert.match(publish, /npm publish --access public/);
  assert.match(publish, /\[skip ci\]/);
  assert.match(publish, /gh release create "v\$\{VERSION\}" --generate-notes/);
  assert.doesNotMatch(publish, /NPM_TOKEN|NODE_AUTH_TOKEN/);
  // registry-url makes setup-node write an .npmrc with a fake NODE_AUTH_TOKEN,
  // which stops npm from using OIDC Trusted Publishing.
  assert.doesNotMatch(publish, /registry-url/);
});

test('dependabot keeps npm and GitHub Actions dependencies current', () => {
  const config = read(path.join('.github', 'dependabot.yml'));
  assert.match(config, /package-ecosystem: npm/);
  assert.match(config, /package-ecosystem: github-actions/);
  assert.match(config, /interval: weekly/);
});
