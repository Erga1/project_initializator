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

test('root publish workflow gates npm releases on version tags', () => {
  const publish = read(path.join('.github', 'workflows', 'publish.yml'));
  assert.match(publish, /tags: \['v\*'\]/);
  assert.match(publish, /id-token: write/);
  assert.match(publish, /does not match package version/);
  assert.match(publish, /npm publish --provenance --access public/);
  assert.match(publish, /NODE_AUTH_TOKEN: \$\{\{ secrets\.NPM_TOKEN \}\}/);
});

test('dependabot keeps npm and GitHub Actions dependencies current', () => {
  const config = read(path.join('.github', 'dependabot.yml'));
  assert.match(config, /package-ecosystem: npm/);
  assert.match(config, /package-ecosystem: github-actions/);
  assert.match(config, /interval: weekly/);
});
