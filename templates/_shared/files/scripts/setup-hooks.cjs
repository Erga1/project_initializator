#!/usr/bin/env node
'use strict';

// Cross-platform hook activation: configures Git to use the checked-in .githooks directory.
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

if (!fs.existsSync('.git')) {
  console.log('No Git repository found; skipping Git hook setup.');
  process.exit(0);
}

const result = spawnSync('git', ['config', 'core.hooksPath', '.githooks'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

if (result.error) {
  console.error(`Unable to configure Git hooks: ${result.error.message}`);
  process.exit(1);
}
process.exit(result.status ?? 1);
