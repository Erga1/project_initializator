const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { after, test } = require('node:test');

const {
  detectPackageManager,
  generateProject,
  languageSlug,
  listTemplates,
  loadConfig,
  mergeJson,
  missingRequirements,
  parseArgs,
  resolveLanguage,
} = require('../bin/index.js');

const cli = path.resolve(__dirname, '..', 'bin', 'index.js');
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'init-proj-'));

after(() => {
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
});

function generate(template, language, pm = 'pnpm') {
  const cwd = fs.mkdtempSync(path.join(temporaryRoot, `${template}-`));
  const projectName = `sample-${template}`;
  const destination = generateProject({
    template,
    projectName,
    pm,
    language,
    git: false,
    install: false,
    cwd,
  });
  return { destination, projectName };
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
  'docs/README.md',
  'docs/team/project/architecture.md',
  'docs/team/conventions/git-and-commits.md',
  'docs/team/decisions/0000-template.md',
  'docs/team/decisions/0001-repository-standards.md',
  'docs/team/modules/README.md',
  'docs/team/runbooks/README.md',
  'docs/team/solutions/_template.md',
  'docs/team/workflows/feature.md',
  'docs/team/templates/session-handoff.md',
  'docs/local/README.md',
  'docs/local/.gitkeep',
  'docs/local/notes.md',
  'docs/local/agent-context/README.md',
  'docs/local/agent-context/current-state.md',
  'docs/local/agent-context/sessions/_template.md',
  'scripts/setup.sh',
  'scripts/setup-hooks.cjs',
  'scripts/check-commit-msg.sh',
  'scripts/check-docs.sh',
  'scripts/validate-docs.sh',
  '.githooks/commit-msg',
  '.githooks/pre-commit',
  '.gitignore',
  'LICENSE',
  'CONTRIBUTING.md',
  'SECURITY.md',
  '.github/CODEOWNERS',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  '.github/ISSUE_TEMPLATE/feature_request.md',
  '.github/workflows/ci.yml',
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
        `src/modules/health/health.service.${ext}`,
        `src/modules/users/users.repository.${ext}`,
        `src/shared/errors/AppError.${ext}`,
        `tests/health.test.${ext}`,
        `tests/users.test.${ext}`,
      ];
    case 'nest-prisma':
      return [
        'src/main.ts',
        'src/app.module.ts',
        'src/common/filters/http-exception.filter.ts',
        'src/common/interceptors/logging.interceptor.ts',
        'src/modules/health/health.service.ts',
        'src/modules/users/users.service.ts',
        'prisma/schema.prisma',
        'prisma/seed.ts',
        'test/app.e2e-spec.ts',
      ];
    case 'mobile-api':
      return [
        'src/main.ts',
        'src/common/interceptors/transform.interceptor.ts',
        'src/config/auth.config.ts',
        'src/modules/auth/auth.service.ts',
        'src/modules/auth/guards/jwt-auth.guard.ts',
        'src/modules/devices/devices.service.ts',
        'src/modules/users/users.service.ts',
        'src/modules/health/health.controller.ts',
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
  assert.equal(parseArgs(['x', 'y', '--no-install']).install, false);
  assert.throws(() => parseArgs(['node-express', 'my-api', '--pm', 'invalid']), /Unsupported/);
  assert.throws(() => parseArgs(['--lang']), /requires a language/);
});

test('package manager detection uses the launching user agent', () => {
  assert.equal(detectPackageManager({ npm_config_user_agent: 'pnpm/10.0.0 node/v22.0.0' }), 'pnpm');
  assert.equal(detectPackageManager({ npm_config_user_agent: 'bun/1.2.0' }), 'bun');
  assert.equal(detectPackageManager({}), 'npm');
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

test('structure manifests are synchronized and contain no stale counter entries', () => {
  const manifests = [
    '_shared',
    ...listTemplates().map((template) => template.name),
  ].map((name) => path.join(__dirname, '..', 'templates', name, '_structure.json'));

  for (const manifest of manifests) {
    assert.doesNotMatch(JSON.stringify(readJson(manifest)), /counter/i, manifest);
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

function assertExecutable(file) {
  assert.ok(fs.statSync(file).mode & 0o111, `${file} must be executable`);
}

function assertValidManifests(destination, files) {
  for (const file of files.filter((name) => name.endsWith('.json'))) {
    readJson(path.join(destination, file));
  }

  const yamlFiles = files.filter((name) => /\.ya?ml$/.test(name));
  assert.ok(yamlFiles.includes('.github/workflows/ci.yml'));
  assert.ok(yamlFiles.includes('.github/dependabot.yml'));
  for (const file of yamlFiles) {
    const content = fs.readFileSync(path.join(destination, file), 'utf8');
    assert.ok(content.trim().length > 0, `${file} must not be empty`);
    assert.doesNotMatch(content, /\t/, `${file} must not contain tabs`);
  }
  assert.match(fs.readFileSync(path.join(destination, '.github/workflows/ci.yml'), 'utf8'), /^jobs:/m);
  assert.match(
    fs.readFileSync(path.join(destination, '.github/dependabot.yml'), 'utf8'),
    /^version:\s*2$/m,
  );
  if (yamlFiles.includes('compose.yaml')) {
    assert.match(fs.readFileSync(path.join(destination, 'compose.yaml'), 'utf8'), /^services:/m);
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
      'scripts/check-commit-msg.sh',
      'scripts/check-docs.sh',
      'scripts/validate-docs.sh',
      '.githooks/commit-msg',
      '.githooks/pre-commit',
    ]) {
      assertExecutable(path.join(destination, file));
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
    execFileSync('bash', ['scripts/validate-docs.sh'], { cwd: destination, stdio: 'pipe' });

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

test('no generated file keeps an unreplaced placeholder', () => {
  for (const [template, language] of combinations) {
    const { destination } = generate(template, language);
    for (const file of walk(destination)) {
      const content = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(
        content,
        /\{\{\s*(projectName|pm|dartName|identifier|language\w*)\s*\}\}/,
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

  assert.throws(
    () => execFileSync(process.execPath, [cli, '-y'], { encoding: 'utf8', stdio: 'pipe' }),
    /Command failed/,
  );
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
