#!/usr/bin/env node
'use strict';

// Keeps package.json#initProjTemplates in sync with the templates directory so
// the published registry metadata can advertise newly added templates.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(process.argv[2] || process.cwd());
const templatesDirectory = path.join(root, 'templates');
const packagePath = path.join(root, 'package.json');

function discoverTemplates() {
  if (!fs.existsSync(templatesDirectory)) {
    throw new Error(`Templates directory not found: ${templatesDirectory}`);
  }
  return fs
    .readdirSync(templatesDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .filter((entry) => {
      const manifest = path.join(templatesDirectory, entry.name, '_structure.json');
      if (!fs.existsSync(manifest)) return false;
      JSON.parse(fs.readFileSync(manifest, 'utf8'));
      return true;
    })
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));
}

function main() {
  const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  const templates = discoverTemplates();
  packageJson.initProjTemplates = templates;
  fs.writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);
  console.log(`Synced ${templates.length} template(s): ${templates.join(', ')}`);
}

try {
  main();
} catch (error) {
  console.error(`sync-templates-meta: ${error.message}`);
  process.exitCode = 1;
}
