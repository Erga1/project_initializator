const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { after, test } = require('node:test');

const {
  checkForUpdates,
  compareSemver,
  detectEphemeralRunner,
  detectPackageManager,
  diffNewTemplates,
  generateProject,
  globalUpgradeCommand,
  isUpdateCheckEnabled,
  languageSlug,
  listTemplates,
  loadConfig,
  mergeJson,
  missingRequirements,
  parseArgs,
  resolveLanguage,
  resolveStructure,
  stripUpdateArgs,
  updateTtlMs,
  validateTemplateLanguage,
} = require('../bin/index.js');

const cli = path.resolve(__dirname, '..', 'bin', 'index.js');
const syncScript = path.resolve(__dirname, '..', 'scripts', 'sync-templates-meta.cjs');
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'init-proj-'));

after(() => {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
});

const PACKAGE_MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'];

function generate(template, language, pm = 'pnpm', options = {}) {
  const cwd = fs.mkdtempSync(path.join(temporaryRoot, `${template}-`));
  const projectName = options.projectName || `sample-${template}`;
  const originalLog = console.log;
  let destination;
  try {
    console.log = () => {};
    destination = generateProject({
      template,
      projectName,
      pm,
      language,
      structure: options.structure,
      git: options.git ?? false,
      install: false,
      cwd,
    });
  } finally {
    console.log = originalLog;
  }
  return { destination, projectName, cwd };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function* walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const universalFiles = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursorrules',
  '.github/copilot-instructions.md',
  'TASK.md',
  'CHANGELOG.md',
  'LICENSE',
  'NOTICE',
  'CODE_OF_CONDUCT.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'SUPPORT.md',
  'docs/README.md',
  'docs/team/project/architecture.md',
  'docs/team/project/sla-and-nfrs.md',
  'docs/team/conventions/git-and-commits.md',
  'docs/team/conventions/observability.md',
  'docs/team/decisions/0000-template.md',
  'docs/team/decisions/0001-repository-standards.md',
  'docs/team/decisions/0002-observability-and-security-baseline.md',
  'docs/team/modules/README.md',
  'docs/team/modules/_template.md',
  'docs/team/runbooks/README.md',
  'docs/team/runbooks/deployment.md',
  'docs/team/runbooks/incident-response.md',
  'docs/team/runbooks/backup-restore.md',
  'docs/team/runbooks/secret-rotation.md',
  'docs/team/solutions/_template.md',
  'docs/team/workflows/feature.md',
  'docs/team/workflows/bugfix.md',
  'docs/team/workflows/chore.md',
  'docs/team/workflows/code-review.md',
  'docs/team/workflows/resume.md',
  'docs/team/workflows/release.md',
  'docs/team/templates/decision.md',
  'docs/team/templates/module.md',
  'docs/team/templates/session-handoff.md',
  'docs/team/templates/solution.md',
  'docs/local/README.md',
  'docs/local/.gitkeep',
  'docs/local/notes.md',
  'docs/local/agent-context/README.md',
  'docs/local/agent-context/current-state.md',
  'docs/local/agent-context/sessions/_template.md',
  'scripts/setup.sh',
  'scripts/setup-hooks.cjs',
  'scripts/resume.sh',
  'scripts/check-commit-msg.sh',
  'scripts/check-docs.sh',
  'scripts/validate-docs.sh',
  '.githooks/commit-msg',
  '.githooks/pre-commit',
  '.gitignore',
  '.github/CODEOWNERS',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/ISSUE_TEMPLATE/feature_request.md',
  '.github/ISSUE_TEMPLATE/config.yml',
  '.github/workflows/ci.yml',
  '.github/workflows/security.yml',
  '.github/workflows/release.yml',
  '.github/dependabot.yml',
  '.editorconfig',
  '.nvmrc',
  '.prettierrc.json',
  '.prettierignore',
];

function architecturePaths(template, language) {
  const ts = language === 'TypeScript';
  const ext = ts ? 'ts' : 'js';
  switch (template) {
    case 'expo':
      return [
        `src/app/_layout.${ts ? 'tsx' : 'jsx'}`,
        `src/app/(auth)/login.${ts ? 'tsx' : 'jsx'}`,
        `src/app/(tabs)/_layout.${ts ? 'tsx' : 'jsx'}`,
        `src/app/(tabs)/index.${ts ? 'tsx' : 'jsx'}`,
        `src/app/+not-found.${ts ? 'tsx' : 'jsx'}`,
        `src/features/auth/services/authService.${ext}`,
        `src/features/home/services/homeService.${ext}`,
        `src/shared/api/client.${ext}`,
        `src/shared/components/Screen.${ts ? 'tsx' : 'jsx'}`,
        `src/shared/utils/logger.${ext}`,
        `src/config/env.${ext}`,
        'assets/.gitkeep',
      ];
    case 'react-next':
      return [
        `src/app/layout.${ts ? 'tsx' : 'js'}`,
        `src/app/page.${ts ? 'tsx' : 'js'}`,
        `src/app/loading.${ts ? 'tsx' : 'js'}`,
        `src/app/error.${ts ? 'tsx' : 'js'}`,
        `src/app/not-found.${ts ? 'tsx' : 'js'}`,
        `src/app/api/health/route.${ext}`,
        `src/components/ui/button.${ts ? 'tsx' : 'js'}`,
        `src/components/layout/header.${ts ? 'tsx' : 'js'}`,
        `src/features/example/services/exampleService.${ext}`,
        `src/app/global-error.${ts ? 'tsx' : 'js'}`,
        `src/components/error-boundary.${ts ? 'tsx' : 'js'}`,
        `src/lib/error-reporting.${ext}`,
        `src/lib/env.${ext}`,
        `tests/integration/health.test.${ext}`,
      ];
    case 'react-vite':
      return [
        `src/app/App.${ts ? 'tsx' : 'jsx'}`,
        `src/app/providers.${ts ? 'tsx' : 'jsx'}`,
        `src/app/router.${ts ? 'tsx' : 'jsx'}`,
        `src/pages/HomePage.${ts ? 'tsx' : 'jsx'}`,
        `src/pages/NotFoundPage.${ts ? 'tsx' : 'jsx'}`,
        `src/features/status/api/statusApi.${ext}`,
        `src/components/ErrorBoundary.${ts ? 'tsx' : 'jsx'}`,
        `src/lib/error-reporting.${ext}`,
        `src/lib/api-client.${ext}`,
        `src/styles/tokens.css`,
        `tests/setup.${ext}`,
      ];
    case 'flutter':
      return [
        'lib/main.dart',
        'lib/app.dart',
        'lib/core/config/app_config.dart',
        'lib/core/error/failures.dart',
        'lib/core/network/api_client.dart',
        'lib/core/router/app_router.dart',
        'lib/core/theme/app_theme.dart',
        'lib/core/utils/logger.dart',
        'lib/features/home/presentation/pages/home_page.dart',
        'test/unit/home_repository_test.dart',
        'test/widget/widget_test.dart',
      ];
    case 'node-express':
      return [
        `src/server.${ext}`,
        `src/app.${ext}`,
        `src/config/env.${ext}`,
        `src/middleware/errorHandler.${ext}`,
        `src/middleware/requestContext.${ext}`,
        `src/modules/health/health.service.${ext}`,
        `src/modules/users/users.repository.${ext}`,
        `src/shared/errors/AppError.${ext}`,
        `src/shared/errors/errorResponse.${ext}`,
        `src/shared/utils/requestContext.${ext}`,
        'openapi/openapi.yaml',
        `tests/health.test.${ext}`,
        `tests/users.test.${ext}`,
      ];
    case 'nest-prisma':
      return [
        'src/main.ts',
        'src/app.module.ts',
        'src/common/filters/http-exception.filter.ts',
        'src/common/interceptors/logging.interceptor.ts',
        'src/common/errors/error-envelope.ts',
        'src/common/lifecycle/graceful-shutdown.ts',
        'src/common/logger/json-logger.service.ts',
        'src/common/middleware/request-context.middleware.ts',
        'src/modules/health/health.service.ts',
        'src/modules/users/users.service.ts',
        'openapi/openapi.yaml',
        'prisma/schema.prisma',
        'prisma/seed.ts',
        'test/app.e2e-spec.ts',
      ];
    case 'mobile-api':
      return [
        'src/main.ts',
        'src/common/interceptors/transform.interceptor.ts',
        'src/common/errors/error-envelope.ts',
        'src/common/lifecycle/graceful-shutdown.ts',
        'src/common/logger/json-logger.service.ts',
        'src/common/middleware/request-context.middleware.ts',
        'src/config/auth.config.ts',
        'src/modules/auth/auth.service.ts',
        'src/modules/auth/guards/jwt-auth.guard.ts',
        'src/modules/devices/devices.service.ts',
        'src/modules/users/users.service.ts',
        'src/modules/health/health.controller.ts',
        'openapi/openapi.yaml',
        'prisma/schema.prisma',
        'test/app.e2e-spec.ts',
      ];
    default:
      return [];
  }
}

test('argument parsing supports package managers, languages, and boolean flags', () => {
  const parsed = parseArgs(['node-express', 'my-api', '--pm=pnpm', '--lang', 'ts', '--git']);
  assert.deepEqual(parsed.positionals, ['node-express', 'my-api']);
  assert.equal(parsed.pm, 'pnpm');
  assert.equal(parsed.language, 'typescript');
  assert.equal(parsed.git, true);
  assert.equal(parseArgs(['--lang=JS']).language, 'javascript');
  assert.equal(parseArgs(['--template=react-vite', 'app']).template, 'react-vite');
  assert.throws(() => parseArgs(['--template']), /requires a name/);
  assert.equal(parseArgs(['x', 'y', '--no-install']).install, false);
  assert.throws(() => parseArgs(['node-express', 'my-api', '--pm', 'invalid']), /Unsupported/);
  assert.throws(() => parseArgs(['--lang']), /requires a language/);
});

test('package manager detection uses the launching user agent', () => {
  assert.equal(detectPackageManager({ npm_config_user_agent: 'pnpm/10.0.0 node/v22.0.0' }), 'pnpm');
  assert.equal(detectPackageManager({ npm_config_user_agent: 'bun/1.2.0' }), 'bun');
  assert.equal(detectPackageManager({}), 'npm');
});

test('all source CI workflows enforce identical governance gates', () => {
  assert.equal(sourceCiWorkflows.length, 5);
  for (const file of sourceCiWorkflows) {
    const label = path.relative(path.join(__dirname, '..'), file);
    assertGovernanceGates(fs.readFileSync(file, 'utf8'), label);
  }
});

test('security workflow adapts to Node, Dart, and missing lockfiles', () => {
  const security = fs.readFileSync(
    path.join(__dirname, '..', 'templates/_shared/files/.github/workflows/security.yml'),
    'utf8',
  );
  assertSecurityAdaptability(security, 'shared security.yml');
});

test('template discovery lists every template with its supported languages', () => {
  const templates = listTemplates();
  assert.deepEqual(
    templates.map(({ name, projectType, languages }) => ({ name, projectType, languages })),
    [
      { name: 'expo', projectType: 'mobile', languages: ['TypeScript', 'JavaScript'] },
      { name: 'flutter', projectType: 'mobile', languages: ['Dart'] },
      { name: 'mobile-api', projectType: 'backend', languages: ['TypeScript'] },
      { name: 'nest-prisma', projectType: 'backend', languages: ['TypeScript'] },
      { name: 'node-express', projectType: 'backend', languages: ['JavaScript', 'TypeScript'] },
      { name: 'react-next', projectType: 'frontend', languages: ['TypeScript', 'JavaScript'] },
      { name: 'react-vite', projectType: 'frontend', languages: ['TypeScript', 'JavaScript'] },
    ],
  );
  assert.equal(templates.find((t) => t.name === 'flutter').ecosystem, 'dart');
});

test('React is not tied to a single bundler: both Vite and Next.js are offered', () => {
  const react = listTemplates().filter((t) => t.framework.startsWith('React +'));
  assert.deepEqual(react.map((t) => t.name).sort(), ['react-next', 'react-vite']);
});

test('task.md is excluded from the CLI package and generated projects', () => {
  const packageJson = readJson(path.join(__dirname, '..', 'package.json'));
  assert.ok(Array.isArray(packageJson.files));
  assert.equal(packageJson.files.includes('task.md'), false);
  for (const [template, language] of combinations) {
    const { destination } = generate(template, language);
    assert.ok(!fs.existsSync(path.join(destination, 'task.md')), template);
  }
});

test('structure manifests are synchronized and contain no stale counter entries', () => {
  const manifests = [
    '_shared',
    ...listTemplates().map((template) => template.name),
  ].map((name) => path.join(__dirname, '..', 'templates', name, '_structure.json'));

  for (const manifest of manifests) {
    assert.doesNotMatch(JSON.stringify(readJson(manifest)), /counter/i, manifest);
  }
  for (const name of ['node-express', 'nest-prisma', 'mobile-api']) {
    assert.ok(loadConfig(name).directories.includes('openapi'), `${name}: missing openapi/`);
  }
  for (const name of listTemplates().map((template) => template.name)) {
    assert.ok(
      loadConfig(name).directories.includes('docs/team/runbooks'),
      `${name}: missing docs/team/runbooks`,
    );
  }
});

test('child templates inherit install, audit, languages, and commands', () => {
  const config = loadConfig('nest-prisma');
  assert.deepEqual(config.postInstall, ['{{pm}} install', '{{pm}} run prisma:generate']);
  assert.equal(config.audit, '{{pm}} audit');
  assert.ok(config.directories.includes('src/prisma'));

  const mobile = loadConfig('mobile-api');
  assert.deepEqual(mobile.languages, ['TypeScript']);
  assert.deepEqual(mobile.postInstall, ['{{pm}} install', '{{pm}} run prisma:generate']);
  assert.ok(mobile.directories.some((dir) => dir.startsWith('src/modules/auth')));
  assert.ok(mobile.directories.includes('src/prisma'));

  const flutter = loadConfig('flutter');
  assert.deepEqual(flutter.postInstall, ['flutter pub add dio', 'flutter pub get']);
  assert.equal(flutter.audit, null);
});

test('language rules: only declared languages are accepted', () => {
  assert.equal(languageSlug('TS'), 'typescript');
  const nest = loadConfig('nest-prisma');
  assert.equal(resolveLanguage(nest, undefined, 'nest-prisma'), 'TypeScript');
  assert.equal(resolveLanguage(nest, 'ts', 'nest-prisma'), 'TypeScript');
  assert.throws(() => resolveLanguage(nest, 'javascript', 'nest-prisma'), /does not support/);
  assert.throws(() => generate('nest-prisma', 'js'), /Supported language\(s\): TypeScript/);
  assert.throws(() => generate('flutter', 'typescript'), /Supported language\(s\): Dart/);
  assert.throws(() => generate('react-vite', 'dart'), /does not support/);
});

test('mergeJson merges objects and arrays, and null deletes keys', () => {
  assert.deepEqual(
    mergeJson(
      { a: 1, scripts: { x: 'x' }, list: [1] },
      { b: 2, scripts: { y: 'y' }, list: [1, 2] },
    ),
    { a: 1, b: 2, scripts: { x: 'x', y: 'y' }, list: [1, 2] },
  );
  assert.deepEqual(mergeJson({ a: 1, b: 2 }, { a: null }), { b: 2 });
});

test('missingRequirements reports absent tools with hints', () => {
  const missing = missingRequirements(loadConfig('flutter'), () => false);
  assert.equal(missing.length, 1);
  assert.equal(missing[0].command, 'flutter');
  assert.deepEqual(
    missingRequirements(loadConfig('flutter'), () => true),
    [],
  );
  assert.deepEqual(
    missingRequirements(loadConfig('node-express'), () => false),
    [],
  );
});

const combinations = listTemplates().flatMap((template) =>
  template.languages.map((language) => [template.name, language]),
);
const managerMatrix = combinations.flatMap(([template, language]) =>
  PACKAGE_MANAGERS.map((pm) => [template, language, pm]),
);

function assertExecutable(file) {
  assert.ok(fs.statSync(file).mode & 0o111, `${file} must be executable`);
}

function assertPosixScript(file) {
  assertExecutable(file);
  assert.equal(
    fs.readFileSync(file, 'utf8').split(/\r?\n/, 1)[0],
    '#!/bin/sh',
    `${file} must use /bin/sh`,
  );
  execFileSync('sh', ['-n', file], { stdio: 'pipe' });
}

const sourceCiWorkflows = ['_shared', 'expo', 'flutter', 'mobile-api', 'nest-prisma'].map((name) =>
  path.join(__dirname, '..', 'templates', name, 'files', '.github', 'workflows', 'ci.yml'),
);

function assertGovernanceGates(ci, label) {
  assert.match(ci, /^on:\s*$/m, `${label}: missing workflow triggers`);
  assert.match(ci, /^\s+push:\s*$/m, `${label}: missing push trigger`);
  assert.match(ci, /^\s+pull_request:\s*$/m, `${label}: missing pull_request trigger`);
  assert.match(ci, /^\s+governance:/m, `${label}: missing governance job`);
  assert.match(ci, /STRICT=1 sh scripts\/validate-docs\.sh/, `${label}: missing strict docs gate`);
  assert.match(ci, /sh scripts\/check-commit-msg\.sh/, `${label}: missing PR title gate script`);
  assert.match(
    ci,
    /\$\{\{\s*github\.event\.pull_request\.title\s*\}\}/,
    `${label}: PR title not passed to the gate`,
  );
  assert.match(
    ci,
    /github\.event_name == 'pull_request'/,
    `${label}: PR title gate is not event-scoped`,
  );
  assert.match(
    ci,
    /MAIN=1 STRICT=1 sh scripts\/validate-docs\.sh/,
    `${label}: missing MAIN session-handoff gate`,
  );
  assert.match(
    ci,
    /github\.ref == 'refs\/heads\/main'/,
    `${label}: MAIN gate is not restricted to main pushes`,
  );
}

function assertSecurityAdaptability(security, label) {
  assert.match(security, /hashFiles\('package\.json'\) != ''/, `${label}: missing Node guard`);
  assert.match(security, /hashFiles\('pubspec\.yaml'\) != ''/, `${label}: missing Dart guard`);
  for (const lockfile of ['pnpm-lock.yaml', 'yarn.lock', 'bun.lockb', 'bun.lock']) {
    assert.ok(security.includes(lockfile), `${label}: missing ${lockfile} detection`);
  }
  for (const pm of PACKAGE_MANAGERS) {
    assert.match(security, new RegExp(`\\b${pm} audit\\b`), `${label}: missing ${pm} audit`);
    assert.match(
      security,
      new RegExp(`No lockfile found; skipping ${pm} audit`),
      `${label}: missing ${pm} lockfile fallback`,
    );
  }
  assert.match(security, /dart pub audit/, `${label}: missing dart pub audit`);
  assert.match(security, /flutter pub outdated/, `${label}: missing Flutter dependency check`);
  assert.match(
    security,
    /if: hashFiles\('package\.json'\) != ''\s*\n\s*uses: github\/codeql-action\/init@v3/,
    `${label}: CodeQL must be skipped for Dart-only projects`,
  );
}

function assertNoUnreplacedPlaceholders(destination, label) {
  for (const file of walk(destination)) {
    const relative = path.relative(destination, file);
    const content = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(
      content,
      /\{\{\s*(?:pm|projectName|dartName|identifier|language\w*|agentRules)\s*\}\}/,
      `${label}: unreplaced placeholder in ${relative}`,
    );
  }
}

function assertPackageManagerAwareness(destination, pm, label, isDart = false) {
  const ci = fs.readFileSync(path.join(destination, '.github/workflows/ci.yml'), 'utf8');
  const security = fs.readFileSync(path.join(destination, '.github/workflows/security.yml'), 'utf8');
  const preCommit = fs.readFileSync(path.join(destination, '.githooks/pre-commit'), 'utf8');

  const detectionFiles = isDart
    ? [['pre-commit', preCommit]]
    : [
        ['ci.yml', ci],
        ['security.yml', security],
        ['pre-commit', preCommit],
      ];
  for (const [name, content] of detectionFiles) {
    assert.ok(content.includes('pnpm-lock.yaml'), `${label}: ${name} cannot detect pnpm`);
    assert.ok(content.includes('yarn.lock'), `${label}: ${name} cannot detect yarn`);
    assert.ok(content.includes('bun.lockb'), `${label}: ${name} cannot detect bun`);
  }
  assert.match(preCommit, /"\$PM" run lint/, `${label}: pre-commit does not use the detected PM`);

  if (isDart) {
    assert.ok(!fs.existsSync(path.join(destination, 'package.json')));
    assert.ok(fs.existsSync(path.join(destination, 'lib/main.dart')));
    assert.match(preCommit, /dart format --output=none --set-exit-if-changed \./);
    assert.match(preCommit, /flutter analyze/);
  } else {
    assert.ok(fs.existsSync(path.join(destination, 'package.json')));
    const readme = fs.readFileSync(path.join(destination, 'README.md'), 'utf8');
    assert.match(
      readme,
      new RegExp(`\\b${pm} (?:install|run)\\b`),
      `${label}: README does not use ${pm}`,
    );
    assert.doesNotMatch(
      ci,
      /npm run (?:lint|typecheck|test)/,
      `${label}: CI hardcodes npm run commands`,
    );
  }

  assertNoUnreplacedPlaceholders(destination, label);
}

function assertValidManifests(destination, files) {
  for (const file of files.filter((name) => name.endsWith('.json'))) {
    readJson(path.join(destination, file));
  }

  const yamlFiles = files.filter((name) => /\.ya?ml$/.test(name));
  for (const file of [
    '.github/workflows/ci.yml',
    '.github/workflows/security.yml',
    '.github/workflows/release.yml',
    '.github/ISSUE_TEMPLATE/config.yml',
    '.github/dependabot.yml',
  ]) {
    assert.ok(yamlFiles.includes(file), `missing YAML manifest ${file}`);
  }
  for (const file of yamlFiles) {
    const content = fs.readFileSync(path.join(destination, file), 'utf8');
    assert.ok(content.trim().length > 0, `${file} must not be empty`);
    assert.doesNotMatch(content, /\t/, `${file} must not contain tabs`);
  }

  const ci = fs.readFileSync(path.join(destination, '.github/workflows/ci.yml'), 'utf8');
  assert.match(ci, /^jobs:/m);
  assert.match(ci, /STRICT=1.*validate-docs\.sh/);
  assert.match(ci, /check-commit-msg\.sh/);
  assert.match(ci, /^  [a-z][a-z-]*:/m);
  assert.match(
    ci,
    /\$\{\{\s*env\.PM\s*\}\} run test|"\$PM" run test|npm test|flutter test/,
  );

  const security = fs.readFileSync(path.join(destination, '.github/workflows/security.yml'), 'utf8');
  assert.match(security, /codeql-action\/init/);
  assert.match(security, /SBOM/i);
  assert.match(
    fs.readFileSync(path.join(destination, '.github/workflows/release.yml'), 'utf8'),
    /v\*\.\*\.\*/,
  );
  assert.match(
    fs.readFileSync(path.join(destination, '.github/dependabot.yml'), 'utf8'),
    /^version:\s*2$/m,
  );
  if (yamlFiles.includes('compose.yaml')) {
    assert.match(fs.readFileSync(path.join(destination, 'compose.yaml'), 'utf8'), /^services:/m);
  }
  if (yamlFiles.includes('openapi/openapi.yaml')) {
    const openapi = fs.readFileSync(path.join(destination, 'openapi/openapi.yaml'), 'utf8');
    assert.match(openapi, /^openapi:\s*3\.1\.\d+/m);
    assert.match(openapi, /bearerAuth/);
    assert.match(openapi, /requestId/);
  }
}

for (const [template, language] of combinations) {
  test(`${template} (${language}) generates a complete project without installing`, () => {
    const { destination, projectName } = generate(template, language);
    const files = [...walk(destination)].map((file) => path.relative(destination, file));

    assert.ok(fs.existsSync(path.join(destination, 'README.md')));
    assert.ok(!fs.existsSync(path.join(destination, 'node_modules')));

    for (const file of universalFiles) {
      assert.ok(fs.existsSync(path.join(destination, file)), `${template}: missing ${file}`);
    }
    assert.ok(!fs.existsSync(path.join(destination, 'task.md')));
    const agentsLines = fs
      .readFileSync(path.join(destination, 'AGENTS.md'), 'utf8')
      .split(/\r?\n/).length;
    assert.ok(agentsLines <= 150, `${template}: AGENTS.md has ${agentsLines} lines`);
    if (template === 'flutter') {
      assert.ok(!fs.existsSync(path.join(destination, 'lib/features/home/usecases')));
    }
    for (const file of architecturePaths(template, language)) {
      assert.ok(fs.existsSync(path.join(destination, file)), `${template}: missing ${file}`);
    }
    assert.doesNotMatch(
      files.find((file) => /(^|\/)counter/.test(file)) || '',
      /./,
      `${template}: counter demo files must be removed`,
    );
    for (const directory of loadConfig(template).directories) {
      assert.ok(
        fs.statSync(path.join(destination, directory)).isDirectory(),
        `${template}: missing configured directory ${directory}`,
      );
    }

    const gitignore = fs.readFileSync(path.join(destination, '.gitignore'), 'utf8');
    assert.match(gitignore, /^\.DS_Store$/m);
    assert.match(gitignore, /^docs\/local\/\*$/m);
    assert.match(gitignore, /^!docs\/local\/README\.md$/m);
    assert.match(gitignore, /^!docs\/local\/\.gitkeep$/m);

    for (const file of [
      'scripts/setup.sh',
      'scripts/resume.sh',
      'scripts/check-commit-msg.sh',
      'scripts/check-docs.sh',
      'scripts/validate-docs.sh',
      '.githooks/commit-msg',
      '.githooks/pre-commit',
    ]) {
      assertPosixScript(path.join(destination, file));
    }
    assert.ok(!fs.existsSync(path.join(destination, '.husky')));
    assert.match(
      fs.readFileSync(path.join(destination, '.githooks/commit-msg'), 'utf8'),
      /scripts\/check-commit-msg\.sh/,
    );
    const preCommit = fs.readFileSync(path.join(destination, '.githooks/pre-commit'), 'utf8');
    assert.match(preCommit, /scripts\/validate-docs\.sh/);
    assert.match(preCommit, /scripts\/check-docs\.sh/);

    assertValidManifests(destination, files);
    execFileSync('sh', ['scripts/validate-docs.sh'], {
      cwd: destination,
      env: { ...process.env, STRICT: '1' },
      stdio: 'pipe',
    });

    assert.match(
      fs.readFileSync(path.join(destination, 'docs/team/modules/_template.md'), 'utf8'),
      /^- Code: `\S+`/m,
    );
    assert.match(
      fs.readFileSync(path.join(destination, 'docs/team/project/sla-and-nfrs.md'), 'utf8'),
      /RTO|RPO/i,
    );
    assert.match(
      fs.readFileSync(path.join(destination, 'docs/team/conventions/observability.md'), 'utf8'),
      /requestId|X-Request-Id|correlation/i,
    );

    if (template === 'flutter') {
      assert.ok(fs.existsSync(path.join(destination, '.github', 'workflows', 'ci.yml')));
      assert.ok(!fs.existsSync(path.join(destination, 'package.json')));
      const test = fs.readFileSync(path.join(destination, 'test/widget/widget_test.dart'), 'utf8');
      assert.match(test, /package:sample_flutter\/app\.dart/);
      return;
    }

    const packageJson = readJson(path.join(destination, 'package.json'));
    assert.equal(packageJson.name, projectName);
    assert.ok(fs.existsSync(path.join(destination, '.github', 'workflows', 'ci.yml')));
    assert.ok(fs.existsSync(path.join(destination, '.github', 'dependabot.yml')));
    // Containers make no sense for a mobile app bundle.
    assert.equal(fs.existsSync(path.join(destination, 'Dockerfile')), template !== 'expo');
    assert.equal(fs.existsSync(path.join(destination, '.dockerignore')), template !== 'expo');
  });
}

test('every template, language, and package manager combination is scaffolded with matching automation', () => {
  assert.equal(managerMatrix.length, 44);
  for (const [template, language, pm] of managerMatrix) {
    const label = `${template}/${language}/${pm}`;
    const isDart = language === 'Dart';
    const { destination } = generate(template, language, pm);
    const expectedManifest = isDart ? 'lib/main.dart' : 'package.json';
    assert.ok(fs.existsSync(path.join(destination, expectedManifest)), `${label}: missing manifest`);
    assertGovernanceGates(
      fs.readFileSync(path.join(destination, '.github/workflows/ci.yml'), 'utf8'),
      label,
    );
    assertSecurityAdaptability(
      fs.readFileSync(path.join(destination, '.github/workflows/security.yml'), 'utf8'),
      label,
    );
    assertPackageManagerAwareness(destination, pm, label, isDart);
  }
});

test('no generated file keeps an unreplaced placeholder', () => {
  for (const [template, language] of combinations) {
    const { destination } = generate(template, language);
    for (const file of walk(destination)) {
      const content = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(
        content,
        /\{\{\s*(projectName|pm|dartName|identifier|language\w*|agentRules)\s*\}\}/,
        file,
      );
    }
  }
});

test('language layers add the right files and merge package.json', () => {
  const ts = generate('react-vite', 'typescript').destination;
  const js = generate('react-vite', 'javascript').destination;
  assert.ok(fs.existsSync(path.join(ts, 'src', 'main.tsx')));
  assert.ok(fs.existsSync(path.join(ts, 'tsconfig.json')));
  assert.ok(!fs.existsSync(path.join(ts, 'src', 'main.jsx')));
  assert.ok(fs.existsSync(path.join(js, 'src', 'main.jsx')));
  assert.ok(!fs.existsSync(path.join(js, 'tsconfig.json')));

  const tsPackage = readJson(path.join(ts, 'package.json'));
  const jsPackage = readJson(path.join(js, 'package.json'));
  assert.equal(tsPackage.scripts.build, 'tsc -b && vite build');
  assert.equal(jsPackage.scripts.build, 'vite build');
  assert.ok(tsPackage.devDependencies.typescript);
  assert.equal(jsPackage.devDependencies.typescript, undefined);
  assert.ok(tsPackage.devDependencies.vite && jsPackage.devDependencies.vite);

  const expressTs = readJson(path.join(generate('node-express', 'ts').destination, 'package.json'));
  const expressJs = readJson(path.join(generate('node-express', 'js').destination, 'package.json'));
  assert.equal(expressTs.scripts.start, 'node dist/server.js');
  assert.equal(expressJs.scripts.start, 'node src/server.js');
  assert.ok(expressTs.dependencies.express && expressJs.dependencies.express);
});

test('mobile-api layers its auth schema and dependencies over nest-prisma', () => {
  const { destination } = generate('mobile-api');
  const packageJson = readJson(path.join(destination, 'package.json'));
  assert.ok(packageJson.dependencies['@nestjs/jwt']);
  assert.ok(packageJson.dependencies['@nestjs/core']);
  const schema = fs.readFileSync(path.join(destination, 'prisma', 'schema.prisma'), 'utf8');
  assert.match(schema, /model RefreshToken/);
  assert.ok(fs.existsSync(path.join(destination, 'src', 'modules', 'auth', 'auth.service.ts')));
  const compose = fs.readFileSync(path.join(destination, 'compose.yaml'), 'utf8');
  assert.match(compose, /POSTGRES_DB: 'sample-mobile-api'/);
});

test('enterprise template capabilities are present in generated output', () => {
  for (const template of ['node-express', 'nest-prisma', 'mobile-api']) {
    const { destination } = generate(template);
    const openapi = fs.readFileSync(path.join(destination, 'openapi/openapi.yaml'), 'utf8');
    assert.match(openapi, /\/health\/live:/);
    assert.match(openapi, /\/health\/ready:/);
    assert.match(openapi, /bearerAuth:/);
    const sourceFiles = [...walk(destination)]
      .filter((file) => /\.(js|ts)$/.test(file))
      .map((file) => fs.readFileSync(file, 'utf8'))
      .join('\n');
    assert.match(sourceFiles, /X-Request-Id/);
    assert.match(sourceFiles, /requestId/);
  }

  const mobileApi = fs.readFileSync(
    path.join(generate('mobile-api').destination, 'openapi/openapi.yaml'),
    'utf8',
  );
  assert.match(mobileApi, /\/api\/v1\/auth\/login:/);
  assert.match(mobileApi, /\/api\/v1\/devices:/);

  for (const template of ['react-next', 'react-vite']) {
    const { destination } = generate(template);
    const configFile = [...walk(destination)].find((file) =>
      /(next\.config\.(mjs|ts)|nginx\.conf)$/.test(file),
    );
    assert.ok(configFile);
    assert.match(fs.readFileSync(configFile, 'utf8'), /Content-Security-Policy/);
  }

  const expoEnv = fs.readFileSync(
    path.join(generate('expo', 'ts').destination, 'src/config/env.ts'),
    'utf8',
  );
  assert.match(expoEnv, /staging/);
  const flutterConfig = fs.readFileSync(
    path.join(generate('flutter').destination, 'lib/core/config/app_config.dart'),
    'utf8',
  );
  assert.match(flutterConfig, /staging/);
});

test('package-manager layers apply only for the chosen manager', () => {
  const pnpm = generate('expo', 'ts', 'pnpm').destination;
  const npm = generate('expo', 'ts', 'npm').destination;
  assert.match(fs.readFileSync(path.join(pnpm, '.npmrc'), 'utf8'), /node-linker=hoisted/);
  assert.ok(!fs.existsSync(path.join(npm, '.npmrc')));
  const app = readJson(path.join(npm, 'app.json'));
  assert.equal(app.expo.ios.bundleIdentifier, 'com.example.sampleexpo');
});

test('CLI lists templates with languages and rejects missing arguments without hanging', () => {
  const list = execFileSync(process.execPath, [cli, '--list'], { encoding: 'utf8' });
  for (const name of [
    'node-express',
    'react-vite',
    'react-next',
    'nest-prisma',
    'expo',
    'flutter',
    'mobile-api',
  ]) {
    assert.match(list, new RegExp(name));
  }
  assert.match(list, /TypeScript, JavaScript/);

  const listCommand = execFileSync(process.execPath, [cli, 'list'], {
    encoding: 'utf8',
    env: { ...process.env, INIT_PROJ_UPDATE_SKIP: '1', CI: 'true' },
  });
  assert.match(listCommand, /node-express/);

  assert.throws(
    () => execFileSync(process.execPath, [cli, '-y'], { encoding: 'utf8', stdio: 'pipe' }),
    /Command failed/,
  );
});

test('CLI accepts --template end to end', () => {
  const cwd = fs.mkdtempSync(path.join(temporaryRoot, 'template-flag-'));
  execFileSync(
    process.execPath,
    [
      cli,
      '--template',
      'node-express',
      'template-flag-app',
      '--lang',
      'js',
      '-y',
      '--no-install',
      '--no-git',
    ],
    {
      cwd,
      env: { ...process.env, INIT_PROJ_UPDATE_SKIP: '1', CI: 'true' },
      stdio: 'pipe',
    },
  );
  assert.ok(fs.existsSync(path.join(cwd, 'template-flag-app', 'README.md')));
});

test('CLI rejects incompatible template and language pairs before scaffolding', () => {
  assert.throws(
    () => validateTemplateLanguage('flutter', 'typescript'),
    /does not support 'typescript'.+Supported language\(s\): Dart/,
  );
  assert.throws(
    () => validateTemplateLanguage('nest-prisma', 'javascript'),
    /does not support 'javascript'.+Supported language\(s\): TypeScript/,
  );

  const cwd = fs.mkdtempSync(path.join(temporaryRoot, 'invalid-lang-'));
  const projectName = 'should-not-exist';
  let failure;
  try {
    execFileSync(
      process.execPath,
      [cli, 'flutter', projectName, '--lang', 'ts', '-y', '--no-install', '--no-git'],
      { cwd, encoding: 'utf8', stdio: 'pipe' },
    );
  } catch (error) {
    failure = error;
  }
  assert.ok(failure, 'incompatible --template/--lang combination must fail');
  assert.match(String(failure.stderr), /does not support 'typescript'/);
  assert.match(String(failure.stderr), /Supported language\(s\): Dart/);
  assert.ok(!fs.existsSync(path.join(cwd, projectName)), 'no project may be created on failure');
});

test('structure selection defaults to deep and rejects unknown profiles', () => {
  assert.equal(resolveStructure(undefined), 'deep');
  assert.equal(resolveStructure('LIGHT'), 'light');
  assert.throws(() => resolveStructure('ultra'), /Unsupported structure 'ultra'/);
  assert.equal(parseArgs(['--structure', 'light']).structure, 'light');
  assert.equal(parseArgs(['--structure=deep']).structure, 'deep');
});

test('light structure drops the deep agent ruleset and team docs but stays valid', () => {
  for (const [template, language] of [
    ['node-express', 'TypeScript'],
    ['react-vite', 'JavaScript'],
    ['expo', 'TypeScript'],
    ['flutter', 'Dart'],
  ]) {
    const label = `${template}/${language}`;
    const { destination } = generate(template, language, 'npm', { structure: 'light' });
    execFileSync('git', ['init', '-q'], { cwd: destination, stdio: 'pipe' });
    for (const file of [
      'AGENTS.md',
      'TASK.md',
      'CHANGELOG.md',
      'docs/README.md',
      'docs/local/agent-context/current-state.md',
      'scripts/validate-docs.sh',
      'scripts/structure.env',
      '.github/workflows/ci.yml',
    ]) {
      assert.ok(fs.existsSync(path.join(destination, file)), `${label}: missing ${file}`);
    }
    for (const file of [
      'CLAUDE.md',
      'GEMINI.md',
      '.cursorrules',
      '.github/copilot-instructions.md',
      'docs/team',
    ]) {
      assert.ok(!fs.existsSync(path.join(destination, file)), `${label}: unexpected ${file}`);
    }
    assert.match(
      fs.readFileSync(path.join(destination, 'scripts/structure.env'), 'utf8'),
      /^PROJECT_STRUCTURE=light$/m,
    );
    const agents = fs.readFileSync(path.join(destination, 'AGENTS.md'), 'utf8');
    assert.match(agents, /Agent Rules \(light\)/);
    assert.doesNotMatch(agents, /\{\{agentRules\}\}/);
    assert.doesNotMatch(agents, /docs\/team\//);
    assert.ok(agents.split(/\r?\n/).length <= 150);
    execFileSync('sh', ['scripts/validate-docs.sh'], {
      cwd: destination,
      env: { ...process.env, STRICT: '1' },
      stdio: 'pipe',
    });
    execFileSync('sh', ['scripts/resume.sh'], { cwd: destination, stdio: 'pipe' });
  }
});

test('CLI accepts --structure end to end', () => {
  const cwd = fs.mkdtempSync(path.join(temporaryRoot, 'structure-flag-'));
  execFileSync(
    process.execPath,
    [
      cli,
      'node-express',
      'light-cli',
      '--lang',
      'ts',
      '--structure',
      'light',
      '-y',
      '--no-install',
      '--no-git',
    ],
    { cwd, stdio: 'pipe' },
  );
  const destination = path.join(cwd, 'light-cli');
  assert.ok(fs.existsSync(path.join(destination, 'AGENTS.md')));
  assert.ok(!fs.existsSync(path.join(destination, 'CLAUDE.md')));
});

test('generated governance scripts run cleanly under POSIX sh', () => {
  const { destination } = generate('node-express', 'ts', 'npm', {
    git: true,
    projectName: 'runtime-check',
  });

  execFileSync('sh', ['scripts/validate-docs.sh'], {
    cwd: destination,
    env: { ...process.env, STRICT: '1' },
    stdio: 'pipe',
  });
  execFileSync('sh', ['scripts/check-docs.sh'], { cwd: destination, stdio: 'pipe' });

  const setup = fs.readFileSync(path.join(destination, 'scripts/setup.sh'), 'utf8');
  assert.match(setup, /node scripts\/setup-hooks\.cjs/);
  assert.match(setup, /git config core\.hooksPath \.githooks/);
  assertExecutable(path.join(destination, 'scripts/setup-hooks.cjs'));
  execFileSync('sh', ['scripts/setup.sh'], { cwd: destination, stdio: 'pipe' });
  assert.equal(
    execFileSync('git', ['config', 'core.hooksPath'], {
      cwd: destination,
      encoding: 'utf8',
    }).trim(),
    '.githooks',
  );

  execFileSync('sh', ['scripts/validate-docs.sh'], {
    cwd: destination,
    env: { ...process.env, MAIN: '1', STRICT: '1' },
    stdio: 'pipe',
  });

  const resume = execFileSync('sh', ['scripts/resume.sh'], {
    cwd: destination,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  for (const heading of [
    '== Branch ==',
    '== Working tree status ==',
    '== Last 10 commits ==',
    '== Diff vs main ==',
  ]) {
    assert.ok(resume.includes(heading), heading);
  }

  const messageFile = path.join(destination, '.git', 'COMMIT_EDITMSG');
  fs.writeFileSync(messageFile, 'feat(ci): enforce governance gates\n');
  execFileSync('sh', ['scripts/check-commit-msg.sh'], { cwd: destination, stdio: 'pipe' });

  fs.writeFileSync(messageFile, 'not a conventional commit\n');
  let failure;
  try {
    execFileSync('sh', ['scripts/check-commit-msg.sh'], { cwd: destination, stdio: 'pipe' });
  } catch (error) {
    failure = error;
  }
  assert.ok(failure, 'invalid commit message must be rejected');
  assert.match(String(failure.stderr), /Invalid commit message/);
});

test('unsafe project names, unknown templates, and missing tools are rejected', () => {
  const base = { pm: 'npm', git: false, install: false, cwd: temporaryRoot };
  assert.throws(
    () => generateProject({ ...base, template: 'node-express', projectName: '../escape' }),
    /Project name/,
  );
  assert.throws(
    () => generateProject({ ...base, template: 'unknown', projectName: 'safe-name' }),
    /Unknown template/,
  );
});

test('a brand-new template directory is discovered, listed, validated, and scaffolded', () => {
  const registry = path.join(temporaryRoot, 'dynamic-registry');
  const shared = path.join(registry, '_shared');
  const fragments = path.join(shared, 'fragments');
  fs.mkdirSync(fragments, { recursive: true });
  fs.writeFileSync(
    path.join(shared, '_structure.json'),
    JSON.stringify({
      name: '_shared',
      projectType: 'shared',
      languages: ['javascript'],
      languageLabels: { javascript: 'JavaScript' },
      defaultLanguage: 'javascript',
    }),
  );
  fs.writeFileSync(path.join(fragments, 'agent-rules.deep.md'), '# Agent Rules (deep)\n');
  fs.writeFileSync(path.join(fragments, 'agent-rules.light.md'), '# Agent Rules (light)\n');

  const demo = path.join(registry, 'demo-dynamic');
  fs.mkdirSync(path.join(demo, 'files'), { recursive: true });
  fs.writeFileSync(
    path.join(demo, '_structure.json'),
    JSON.stringify({
      name: 'demo-dynamic',
      displayName: 'Dynamic Demo',
      description: 'A template added without touching the CLI',
      category: 'cli',
      projectType: 'cli',
      languages: ['typescript'],
      languageLabels: { typescript: 'TypeScript' },
      defaultLanguage: 'typescript',
      packageManagers: ['npm'],
      defaultPackageManager: 'npm',
    }),
  );
  fs.writeFileSync(
    path.join(demo, 'files', 'README.md'),
    '# {{projectName}}\n\nBuilt with {{languageName}}.\n',
  );

  const env = {
    ...process.env,
    INIT_PROJ_TEMPLATES_DIR: registry,
    INIT_PROJ_UPDATE_SKIP: '1',
    CI: 'true',
  };
  const help = execFileSync(process.execPath, [cli, '--help'], { encoding: 'utf8', env });
  const list = execFileSync(process.execPath, [cli, '--list'], { encoding: 'utf8', env });
  assert.match(help, /demo-dynamic - Dynamic Demo/);
  assert.match(help, /languages: TypeScript \| package managers: npm/);
  assert.match(list, /demo-dynamic/);

  const cwd = fs.mkdtempSync(path.join(temporaryRoot, 'dynamic-scaffold-'));
  execFileSync(
    process.execPath,
    [
      cli,
      'demo-dynamic',
      'dynamic-app',
      '--lang',
      'ts',
      '-y',
      '--no-install',
      '--no-git',
    ],
    { cwd, env, stdio: 'pipe' },
  );
  const readme = fs.readFileSync(path.join(cwd, 'dynamic-app', 'README.md'), 'utf8');
  assert.match(readme, /# dynamic-app/);
  assert.match(readme, /Built with TypeScript\./);

  let failure;
  try {
    execFileSync(
      process.execPath,
      [cli, 'demo-dynamic', 'invalid-app', '--lang', 'dart', '-y', '--no-install'],
      { cwd, env, stdio: 'pipe' },
    );
  } catch (error) {
    failure = error;
  }
  assert.ok(failure, 'an unsupported language must be rejected');
  assert.match(String(failure.stderr), /does not support 'dart'/);
});

test('sync-templates-meta keeps initProjTemplates sorted and excludes private directories', () => {
  const project = fs.mkdtempSync(path.join(temporaryRoot, 'sync-meta-'));
  for (const name of ['_shared', 'alpha', 'zeta']) {
    fs.mkdirSync(path.join(project, 'templates', name), { recursive: true });
    fs.writeFileSync(
      path.join(project, 'templates', name, '_structure.json'),
      JSON.stringify({ name }),
    );
  }
  fs.writeFileSync(
    path.join(project, 'package.json'),
    `${JSON.stringify({ name: 'fixture', initProjTemplates: ['stale'] }, null, 2)}\n`,
  );

  execFileSync(process.execPath, [syncScript, project], { stdio: 'pipe' });
  assert.deepEqual(readJson(path.join(project, 'package.json')).initProjTemplates, [
    'alpha',
    'zeta',
  ]);
});

test('semver comparison and template diff handle stable, patch, minor, and pre-release versions', () => {
  assert.equal(compareSemver('0.4.0', '0.4.1'), -1);
  assert.equal(compareSemver('0.4.0', '0.5.0'), -1);
  assert.equal(compareSemver('1.0.0-beta.1', '1.0.0'), -1);
  assert.equal(compareSemver('1.0.0', '1.0.0-beta.1'), 1);
  assert.equal(compareSemver('1.2.3', '1.2.3'), 0);
  assert.deepEqual(diffNewTemplates(['expo'], ['expo', 'zeta', 'alpha', 'zeta']), [
    'alpha',
    'zeta',
  ]);
  assert.equal(updateTtlMs({ INIT_PROJ_UPDATE_INTERVAL_MS: '1000' }), 1000);
  assert.equal(updateTtlMs({}), 60 * 60 * 1000);
});

test('update checker is cached, offline-safe, and respects skip flags', async (t) => {
  const server = http.createServer((request, response) => {
    if (String(request.url).endsWith('/latest')) {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(
        JSON.stringify({ version: '9.9.9', initProjTemplates: ['expo', 'brand-new'] }),
      );
      return;
    }
    response.writeHead(404);
    response.end();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const registryUrl = `http://127.0.0.1:${server.address().port}`;
  const cacheFile = path.join(temporaryRoot, 'update-cache.json');
  const first = await checkForUpdates({
    currentVersion: '0.4.0',
    localTemplates: ['expo'],
    registryUrl,
    cachePath: cacheFile,
    now: 1_000_000,
    env: {},
  });
  assert.equal(first.checked, true);
  assert.equal(first.fromCache, false);
  assert.equal(first.latestVersion, '9.9.9');
  assert.equal(first.isNewer, true);
  assert.deepEqual(first.newTemplates, ['brand-new']);
  assert.equal(readJson(cacheFile).latestVersion, '9.9.9');

  const cached = await checkForUpdates({
    currentVersion: '0.4.0',
    localTemplates: ['expo'],
    registryUrl: 'http://127.0.0.1:1',
    cachePath: cacheFile,
    now: 1_000_000 + 1000,
    env: {},
  });
  assert.equal(cached.checked, true);
  assert.equal(cached.fromCache, true);
  assert.equal(cached.latestVersion, '9.9.9');

  const forced = await checkForUpdates({
    currentVersion: '0.4.0',
    localTemplates: ['expo'],
    registryUrl: 'http://127.0.0.1:1',
    cachePath: cacheFile,
    force: true,
    env: {},
  });
  assert.equal(forced.checked, false);

  const offline = await checkForUpdates({
    currentVersion: '0.4.0',
    registryUrl: 'http://127.0.0.1:1',
    cachePath: path.join(temporaryRoot, 'missing-update-cache.json'),
    env: {},
  });
  assert.equal(offline.checked, false);
  assert.deepEqual(offline.newTemplates, []);

  assert.equal(isUpdateCheckEnabled({ noUpdateCheck: true }, {}, { isTTY: true }), false);
  assert.equal(isUpdateCheckEnabled({}, { CI: 'true' }, { isTTY: true }), false);
  assert.equal(isUpdateCheckEnabled({}, { NO_UPDATE_NOTIFIER: '1' }, { isTTY: true }), false);
  assert.equal(isUpdateCheckEnabled({}, {}, { isTTY: false }), false);
  assert.equal(isUpdateCheckEnabled({ checkUpdate: true }, {}, { isTTY: false }), true);
  assert.equal(isUpdateCheckEnabled({ update: true }, { CI: 'true' }, { isTTY: true }), true);
});

test('self-update detects ephemeral runners and builds the right upgrade commands', () => {
  assert.equal(
    detectEphemeralRunner('/home/user/.npm/_npx/123/node_modules/.bin/init-proj', {}),
    'npx',
  );
  assert.equal(
    detectEphemeralRunner('/usr/local/bin/init-proj', {
      npm_command: 'dlx',
      npm_config_user_agent: 'pnpm/10.0.0 node/v24.0.0',
    }),
    'pnpm-dlx',
  );
  assert.equal(detectEphemeralRunner('/usr/local/bin/init-proj', {}), null);
  assert.deepEqual(globalUpgradeCommand('@erga/init-proj', 'pnpm'), [
    'pnpm',
    'add',
    '-g',
    '@erga/init-proj@latest',
  ]);
  assert.deepEqual(stripUpdateArgs(['update', 'node-express', 'app', '-y', '--update']), [
    'node-express',
    'app',
    '-y',
  ]);
});

test('publish workflow uses npm OIDC trusted publishing without token secrets', () => {
  const workflow = fs.readFileSync(
    path.join(__dirname, '..', '.github', 'workflows', 'publish.yml'),
    'utf8',
  );
  assert.match(workflow, /id-token: write/);
  assert.match(workflow, /contents: write/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm publish --access public/);
  assert.doesNotMatch(workflow, /NPM_TOKEN|NODE_AUTH_TOKEN/);
  assert.doesNotMatch(workflow, /registry-url/);
});
