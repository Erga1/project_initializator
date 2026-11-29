#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, execSync, spawnSync } = require('node:child_process');

const PACKAGE_MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'];
const STRUCTURES = ['deep', 'light'];
const UPDATE_TIMEOUT_MS = 1500;
const UPDATE_CACHE_TTL_MS = 60 * 60 * 1000;
const NPM_REGISTRY = 'https://registry.npmjs.org';
const SELF_PACKAGE_NAME = '@erga/init-proj';
const PROJECT_TYPE_LABELS = {
  backend: 'Backend API',
  frontend: 'Frontend web application',
  mobile: 'Mobile application',
  fullstack: 'Full-stack application',
  cli: 'Command-line tool',
  library: 'Library or package',
};
// npm strips these dotfiles from published packages, so templates store them with a prefix.
const RENAMED_FILES = { _gitignore: '.gitignore', _npmrc: '.npmrc' };
const LANGUAGE_ALIASES = { ts: 'typescript', js: 'javascript', py: 'python' };
const TEXT_EXTENSIONS = new Set([
  '.cjs',
  '.conf',
  '.css',
  '.csv',
  '.dart',
  '.editorconfig',
  '.env',
  '.example',
  '.gitignore',
  '.html',
  '.htm',
  '.ini',
  '.js',
  '.json',
  '.jsx',
  '.md',
  '.mjs',
  '.mts',
  '.cts',
  '.nvmrc',
  '.prisma',
  '.prettierignore',
  '.properties',
  '.sh',
  '.svg',
  '.toml',
  '.ts',
  '.tsx',
  '.txt',
  '.xml',
  '.yaml',
  '.yml',
]);
const TEXT_FILENAMES = new Set([
  '.dockerignore',
  '.env.example',
  '.gitattributes',
  '.gitignore',
  '.npmrc',
  '.prettierignore',
  'Dockerfile',
  'LICENSE',
]);

function languageSlug(name) {
  const slug = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  return LANGUAGE_ALIASES[slug] || slug;
}

function resolveStructure(requested) {
  if (requested === undefined || requested === null || requested === '') return 'deep';
  const match = STRUCTURES.find((item) => item === String(requested).toLowerCase());
  if (!match) {
    throw new Error(`Unsupported structure '${requested}'. Choose ${STRUCTURES.join(', ')}.`);
  }
  return match;
}

function templatesRoot() {
  const override = process.env.INIT_PROJ_TEMPLATES_DIR;
  return path.resolve(override || path.join(__dirname, '..', 'templates'));
}

function usage(templates = []) {
  const sample = templates[0];
  const sampleLanguage = sample
    ? languageSlug(sample.languageIds?.[0] || sample.languages?.[0] || '')
    : '';
  const sampleLine = sample
    ? `\n  init-proj ${sample.name} my-project --lang ${sampleLanguage} --pm ${
        sample.defaultPackageManager || 'npm'
      }`
    : '\n  init-proj <template> <project-name> --lang <language> --pm <manager>';
  const templateLines = templates.length
    ? templates
        .map((template) => {
          const managers = template.packageManagers?.length
            ? template.packageManagers
            : PACKAGE_MANAGERS;
          return [
            `  ${template.name} - ${template.displayName}`,
            `      ${template.description}`,
            `      languages: ${template.languages.join(', ')} | package managers: ${managers.join(', ')}`,
          ].join('\n');
        })
        .join('\n')
    : '  (none found - add templates/<name>/_structure.json)';

  return `Usage: init-proj <template> <project-name> [options]

Available templates (discovered from templates/):
${templateLines}

Options:
  --template <name>       Template to scaffold (also accepted as the first positional argument)
  --lang <language>       Language supported by the selected template (aliases: ts, js)
  --pm <manager>          npm, pnpm, yarn, or bun (also: --pm=pnpm)
  --structure <name>      deep (full governance and agent rules) or light (minimal rules)
  --git / --no-git        Initialize or skip a Git repository
  --install               Install dependencies without asking
  --no-install            Skip dependency installation and post-install commands
  -y, --yes               Non-interactive mode; required arguments are still needed
  list, --list, --list-templates
                          List all locally available templates
  update, --update        Update the CLI to the latest published version
  --check-update          Check for a newer version without installing it
  --no-update-check       Skip the automatic update check for this run
  -h, --help              Show this help

Examples:
  init-proj${sampleLine}
  init-proj <template> <project-name> --structure light -y`;
}

function parseArgs(argv) {
  const result = {
    positionals: [],
    git: undefined,
    install: undefined,
    yes: false,
    list: false,
    help: false,
    update: false,
    checkUpdate: false,
    noUpdateCheck: false,
    template: undefined,
    pm: undefined,
    language: undefined,
    structure: undefined,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--') {
      result.positionals.push(...argv.slice(index + 1));
      break;
    }
    if (arg === 'update') result.update = true;
    else if (arg === 'list') result.list = true;
    else if (arg === '--list' || arg === '--list-templates') result.list = true;
    else if (arg === '--update') result.update = true;
    else if (arg === '--check-update') result.checkUpdate = true;
    else if (arg === '--no-update-check') result.noUpdateCheck = true;
    else if (arg === '--help' || arg === '-h') result.help = true;
    else if (arg === '--git') result.git = true;
    else if (arg === '--no-git') result.git = false;
    else if (arg === '--no-install') result.install = false;
    else if (arg === '--install') result.install = true;
    else if (arg === '--yes' || arg === '-y') result.yes = true;
    else if (arg === '--template') {
      index += 1;
      if (!argv[index]) throw new Error('--template requires a name.');
      result.template = argv[index];
    } else if (arg.startsWith('--template=')) {
      result.template = arg.slice('--template='.length);
    } else if (arg === '--lang' || arg === '--language') {
      index += 1;
      if (!argv[index]) throw new Error('--lang requires a language.');
      result.language = languageSlug(argv[index]);
    } else if (arg.startsWith('--lang=')) {
      result.language = languageSlug(arg.slice('--lang='.length));
    } else if (arg === '--pm') {
      index += 1;
      if (!argv[index]) throw new Error('--pm requires a package manager.');
      result.pm = argv[index];
    } else if (arg.startsWith('--pm=')) {
      result.pm = arg.slice('--pm='.length);
    } else if (arg === '--structure') {
      index += 1;
      if (!argv[index]) throw new Error('--structure requires a name.');
      result.structure = resolveStructure(argv[index]);
    } else if (arg.startsWith('--structure=')) {
      result.structure = resolveStructure(arg.slice('--structure='.length));
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      result.positionals.push(arg);
    }
  }

  if (result.positionals.length > 2) {
    throw new Error('Too many positional arguments.');
  }
  if (result.pm !== undefined && !PACKAGE_MANAGERS.includes(result.pm)) {
    throw new Error(
      `Unsupported package manager '${result.pm}'. Choose ${PACKAGE_MANAGERS.join(', ')}.`,
    );
  }
  return result;
}

function detectPackageManager(env = process.env) {
  const userAgent = env.npm_config_user_agent || '';
  const manager = userAgent.split('/')[0];
  return PACKAGE_MANAGERS.includes(manager) ? manager : 'npm';
}

function displayLanguage(config, language) {
  const slug = languageSlug(language);
  if (config && config.languageLabels && config.languageLabels[slug]) {
    return config.languageLabels[slug];
  }
  return String(language || '')
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function listTemplates() {
  const root = templatesRoot();
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .filter((entry) => fs.existsSync(path.join(root, entry.name, '_structure.json')))
    .map((entry) => {
      const config = loadConfig(entry.name);
      const languageIds = config.languages.map(languageSlug);
      return {
        name: entry.name,
        displayName: config.displayName || config.framework || entry.name,
        description: config.description || '',
        category: config.category || config.projectType || 'other',
        projectType: config.projectType || config.category || 'other',
        languages: languageIds.map((id) => displayLanguage(config, id)),
        languageIds,
        defaultLanguage: displayLanguage(config, config.defaultLanguage || languageIds[0]),
        packageManagers: config.packageManagers,
        defaultPackageManager: config.defaultPackageManager || detectPackageManager(),
        language: displayLanguage(config, languageIds[0]),
        framework: config.framework || entry.name,
        ecosystem: config.ecosystem,
      };
    })
    .sort((left, right) => left.name.localeCompare(right.name));
}

function asCommandArray(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function loadConfig(name, seen = new Set(), structure = 'deep') {
  if (seen.has(name)) throw new Error(`Circular template inheritance involving '${name}'.`);
  seen.add(name);

  const root = templatesRoot();
  const directory = path.resolve(root, name);
  if (directory !== root && !directory.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Invalid template path '${name}'.`);
  }
  const configPath = path.join(directory, '_structure.json');
  if (!fs.existsSync(configPath)) throw new Error(`Template '${name}' has no _structure.json.`);

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const parent = config.extends ? loadConfig(config.extends, seen, structure) : {};
  const declaredLanguages =
    config.languages || (config.language ? [config.language] : parent.languages) || ['javascript'];
  const languageLabels = { ...(parent.languageLabels || {}), ...(config.languageLabels || {}) };
  const languageIds = [...new Set(declaredLanguages.map(languageSlug))];
  const languages = languageIds.map((id) => languageLabels[id] || displayLanguage(config, id));
  const defaultLanguageId = languageSlug(config.defaultLanguage || languageIds[0]);
  const defaultLanguage =
    languageLabels[defaultLanguageId] || displayLanguage(config, defaultLanguageId);
  const packageManagers = [
    ...new Set(config.packageManagers || parent.packageManagers || PACKAGE_MANAGERS),
  ];
  const rules = { ...(parent.rules || {}), ...(config.rules || {}) };
  if (packageManagers.length) rules.packageManagers = packageManagers;
  const structures = { ...(parent.structures || {}), ...(config.structures || {}) };
  const structureConfig = { ...(structures[structure] || {}) };
  const excludedDirectories = structureConfig.excludeDirectories || [];
  const excludedFiles = structureConfig.excludeFiles || [];
  const merged = {
    ...parent,
    ...config,
    name: config.name || name,
    displayName: config.displayName || config.framework || parent.displayName || config.name || name,
    category: config.category || config.projectType || parent.category || 'other',
    languages,
    languageIds,
    language: defaultLanguage,
    defaultLanguage,
    languageLabels,
    packageManagers,
    defaultPackageManager:
      config.defaultPackageManager || parent.defaultPackageManager || detectPackageManager(),
    ecosystem: config.ecosystem || parent.ecosystem || 'node',
    rules,
    exclude: [
      ...new Set([...(parent.exclude || []), ...(config.exclude || []), ...excludedFiles]),
    ],
    bootstrap: [...asCommandArray(parent.bootstrap), ...asCommandArray(config.bootstrap)],
    directories: [
      ...new Set([...(parent.directories || []), ...(config.directories || [])]),
    ].filter((directory) => !excludedDirectories.includes(directory)),
    structures,
    postInstall: [
      ...(config.inheritPostInstall === false ? [] : asCommandArray(parent.postInstall)),
      ...asCommandArray(config.postInstall),
    ],
    nextSteps:
      config.nextSteps === undefined ? parent.nextSteps || [] : asCommandArray(config.nextSteps),
    audit: config.audit === undefined ? parent.audit : config.audit,
  };
  seen.delete(name);
  return merged;
}

function validateProjectName(name) {
  if (!name || !/^[a-z0-9-_]+$/i.test(name)) {
    throw new Error('Project name may contain only letters, numbers, hyphens, and underscores.');
  }
}

// Compatibility rules: a template only supports the languages it declares.
function resolveLanguage(config, requested, templateName) {
  if (!requested) return config.languages[0];
  const match = config.languages.find(
    (language) => languageSlug(language) === languageSlug(requested),
  );
  if (!match) {
    const supported = config.languages.map((language) => displayLanguage(config, language));
    throw new Error(
      `'${templateName}' does not support ${requested}. Supported language(s): ${supported.join(', ')}.`,
    );
  }
  return match;
}

function validateTemplateLanguage(templateName, language) {
  const selected = listTemplates().find((item) => item.name === templateName);
  if (!selected) {
    throw new Error(
      `Unknown template '${templateName}'. Run init-proj --list to see available templates.`,
    );
  }

  const available = selected.languageIds || selected.languages.map(languageSlug);
  if (language === undefined || language === null || language === '') {
    return available.length === 1 ? available[0] : undefined;
  }

  const match = available.find((item) => languageSlug(item) === languageSlug(language));
  if (!match) {
    throw new Error(
      `'${templateName}' does not support '${language}'. Supported language(s): ${selected.languages.join(', ')}.`,
    );
  }
  return match;
}

function readPackageMetadata(root = path.join(__dirname, '..')) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  return {
    name: pkg.name || SELF_PACKAGE_NAME,
    version: pkg.version || '0.0.0',
    templates: Array.isArray(pkg.initProjTemplates) ? pkg.initProjTemplates : [],
  };
}

function updateCachePath(env = process.env) {
  let base;
  if (process.platform === 'win32') {
    base = env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  } else {
    base = env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache');
  }
  if (!base) base = os.tmpdir();
  return path.join(base, 'erga-init-proj', 'update-check.json');
}

function readUpdateCache(file) {
  try {
    const cache = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Number.isFinite(cache.lastCheckedAt) || typeof cache.latestVersion !== 'string') {
      return null;
    }
    return {
      lastCheckedAt: cache.lastCheckedAt,
      latestVersion: cache.latestVersion,
      latestTemplates: Array.isArray(cache.latestTemplates)
        ? cache.latestTemplates.map(String)
        : [],
    };
  } catch {
    return null;
  }
}

function writeUpdateCache(file, data) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const payload = {
      lastCheckedAt: Number.isFinite(data.lastCheckedAt) ? data.lastCheckedAt : Date.now(),
      latestVersion: String(data.latestVersion || ''),
      latestTemplates: Array.isArray(data.latestTemplates)
        ? data.latestTemplates.map(String)
        : [],
    };
    fs.writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`);
    return true;
  } catch {
    return false;
  }
}

function parseSemver(version) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/.exec(String(version || ''));
  if (!match) return null;
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    pre: match[4] ? match[4].split('.') : [],
  };
}

function compareSemver(left, right) {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) return 0;
  for (let index = 0; index < 3; index += 1) {
    if (a.core[index] !== b.core[index]) return a.core[index] < b.core[index] ? -1 : 1;
  }
  if (!a.pre.length && !b.pre.length) return 0;
  if (!a.pre.length) return 1;
  if (!b.pre.length) return -1;
  for (let index = 0; index < Math.max(a.pre.length, b.pre.length); index += 1) {
    const x = a.pre[index];
    const y = b.pre[index];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x === y) continue;
    const xNumeric = /^\d+$/.test(x);
    const yNumeric = /^\d+$/.test(y);
    if (xNumeric && yNumeric) return Number(x) < Number(y) ? -1 : 1;
    if (xNumeric) return -1;
    if (yNumeric) return 1;
    return x < y ? -1 : 1;
  }
  return 0;
}

function diffNewTemplates(localTemplates, remoteTemplates) {
  const installed = new Set((localTemplates || []).map(String));
  return [...new Set((remoteTemplates || []).map(String))]
    .filter((name) => !installed.has(name))
    .sort((left, right) => left.localeCompare(right));
}

function updateTtlMs(env = process.env) {
  const configured = Number(env.INIT_PROJ_UPDATE_INTERVAL_MS);
  return Number.isFinite(configured) && configured >= 0 ? configured : UPDATE_CACHE_TTL_MS;
}

function isUpdateCheckEnabled(options = {}, env = process.env, stdout = process.stdout) {
  if (options.noUpdateCheck || env.INIT_PROJ_UPDATE_SKIP === '1') return false;
  const explicit = Boolean(options.checkUpdate || options.update);
  if (!explicit && (env.CI === 'true' || env.CI === '1' || env.NO_UPDATE_NOTIFIER === '1')) {
    return false;
  }
  if (!explicit && !stdout.isTTY) return false;
  return true;
}

async function fetchLatestPackageInfo({
  packageName = SELF_PACKAGE_NAME,
  registryUrl = NPM_REGISTRY,
  timeoutMs = UPDATE_TIMEOUT_MS,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof fetchImpl !== 'function') return null;
  const url = `${String(registryUrl).replace(/\/$/, '')}/${encodeURIComponent(packageName)}/latest`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (typeof timer.unref === 'function') timer.unref();
  try {
    const response = await fetchImpl(url, {
      signal: controller.signal,
      headers: { accept: 'application/json' },
    });
    if (!response || response.ok === false) return null;
    const data = await response.json();
    if (!data || typeof data.version !== 'string') return null;
    return {
      latestVersion: data.version,
      latestTemplates: Array.isArray(data.initProjTemplates)
        ? data.initProjTemplates.map(String)
        : [],
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function checkForUpdates({
  packageName = SELF_PACKAGE_NAME,
  currentVersion = '0.0.0',
  localTemplates = [],
  cacheFile,
  cachePath,
  force = false,
  now = Date.now(),
  ttlMs,
  timeoutMs = UPDATE_TIMEOUT_MS,
  registryUrl = NPM_REGISTRY,
  fetchImpl = globalThis.fetch,
  env = process.env,
} = {}) {
  const file = cacheFile || cachePath || updateCachePath(env);
  const effectiveTtl = ttlMs === undefined ? updateTtlMs(env) : ttlMs;
  const cached = force ? null : readUpdateCache(file);
  let latest = cached;
  let fromCache = Boolean(cached);
  const fresh = cached && now - cached.lastCheckedAt < effectiveTtl;

  if (!fresh) {
    const remote = await fetchLatestPackageInfo({
      packageName,
      registryUrl,
      timeoutMs,
      fetchImpl,
    });
    if (remote) {
      latest = { lastCheckedAt: now, ...remote };
      fromCache = false;
      writeUpdateCache(file, latest);
    } else if (cached) {
      fromCache = true;
    }
  }

  if (!latest) {
    return {
      checked: false,
      fromCache: false,
      currentVersion,
      latestVersion: null,
      isNewer: false,
      newTemplates: [],
    };
  }

  return {
    checked: true,
    fromCache,
    currentVersion,
    latestVersion: latest.latestVersion,
    isNewer: compareSemver(latest.latestVersion, currentVersion) > 0,
    newTemplates: diffNewTemplates(localTemplates, latest.latestTemplates),
  };
}

function printUpdateNotice(info) {
  if (!info || !info.isNewer) return;
  console.log(`\nUpdate available: ${info.currentVersion} -> ${info.latestVersion}`);
  if (info.newTemplates.length) {
    console.log(`New templates available: ${info.newTemplates.join(', ')}`);
  }
}

async function promptUpdate(packageName, latestVersion) {
  try {
    const { createInterface } = await import('node:readline/promises');
    const reader = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const answer = await reader.question(
        `A new version of ${packageName} (v${latestVersion}) is available. Update now to get the latest templates? (Y/n) `,
      );
      return !/^n(?:o)?$/i.test(String(answer).trim());
    } finally {
      reader.close();
    }
  } catch {
    return false;
  }
}

function detectEphemeralRunner(argv1 = process.argv[1], env = process.env) {
  const entry = String(argv1 || '').toLowerCase();
  const execPath = String(env.npm_execpath || '').toLowerCase();
  const userAgent = String(env.npm_config_user_agent || '').toLowerCase();
  const npmCommand = String(env.npm_command || '').toLowerCase();
  if (
    entry.includes('bunx') ||
    execPath.includes('bunx') ||
    userAgent.includes('bunx') ||
    npmCommand === 'bunx'
  ) {
    return 'bunx';
  }
  if ((npmCommand === 'dlx' || execPath.includes('pnpm')) && userAgent.includes('pnpm')) {
    return 'pnpm-dlx';
  }
  if ((npmCommand === 'dlx' || execPath.includes('yarn')) && userAgent.includes('yarn')) {
    return 'yarn-dlx';
  }
  if (npmCommand === 'exec' || entry.includes('_npx') || userAgent.includes('npx')) {
    return 'npx';
  }
  return null;
}

function globalUpgradeCommand(packageName, pm = 'npm') {
  const spec = `${packageName}@latest`;
  if (pm === 'pnpm') return ['pnpm', 'add', '-g', spec];
  if (pm === 'yarn') return ['yarn', 'global', 'add', spec];
  if (pm === 'bun') return ['bun', 'add', '-g', spec];
  return ['npm', 'install', '-g', spec];
}

function stripUpdateArgs(args) {
  return args.filter((arg) => arg !== 'update' && arg !== '--update' && arg !== '--check-update');
}

function isPermissionError(error) {
  return Boolean(
    error &&
      (error.code === 'EACCES' || /EACCES|permission denied/i.test(String(error.message || ''))),
  );
}

function selfUpdate({
  packageName = SELF_PACKAGE_NAME,
  args = [],
  pm = 'npm',
  runner,
  argv1 = process.argv[1],
  env = process.env,
  spawn = spawnSync,
} = {}) {
  const spec = `${packageName}@latest`;
  const ephemeral = runner === undefined ? detectEphemeralRunner(argv1, env) : runner;

  if (ephemeral) {
    let command = 'npx';
    let commandArgs = ['--yes', spec, ...args];
    if (ephemeral === 'bunx') {
      command = 'bunx';
      commandArgs = [spec, ...args];
    } else if (ephemeral === 'pnpm-dlx') {
      command = 'pnpm';
      commandArgs = ['dlx', spec, ...args];
    } else if (ephemeral === 'yarn-dlx') {
      command = 'yarn';
      commandArgs = ['dlx', spec, ...args];
    }
    const result = spawn(command, commandArgs, { stdio: 'inherit', env });
    return {
      mode: ephemeral,
      status: result.status ?? 1,
      command: [command, ...commandArgs],
      error: result.error,
    };
  }

  const upgrade = globalUpgradeCommand(packageName, pm);
  const result = spawn(upgrade[0], upgrade.slice(1), { stdio: 'inherit', env });
  if (isPermissionError(result.error)) {
    console.error(`Permission denied. Upgrade manually:\n  ${upgrade.join(' ')}`);
  }
  return {
    mode: 'global',
    status: result.status ?? 1,
    command: upgrade,
    error: result.error,
  };
}

function relaunchUpdated(args, { argv1 = process.argv[1], env = process.env, spawn = spawnSync } = {}) {
  const result = spawn(process.execPath, [argv1, ...stripUpdateArgs(args)], {
    stdio: 'inherit',
    env: { ...env, INIT_PROJ_UPDATE_SKIP: '1' },
  });
  return result.status ?? 1;
}

function commandExists(command) {
  const probe = process.platform === 'win32' ? 'where' : 'which';
  return spawnSync(probe, [command], { stdio: 'ignore' }).status === 0;
}

function missingRequirements(config, exists = commandExists) {
  return ((config.rules && config.rules.requires) || []).filter((item) => !exists(item.command));
}

function buildVariables({ projectName, pm, language, languageLabel, structure }) {
  const words = projectName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const dartName = /^[a-z]/.test(words) ? words : `app_${words}`;
  const identifier = dartName.replace(/_/g, '');
  const resolvedStructure = resolveStructure(structure);
  return {
    projectName,
    pm,
    language: languageSlug(language),
    languageName: languageLabel || language,
    dartName,
    identifier,
    structure: resolvedStructure,
    agentRules: fs.readFileSync(
      path.join(templatesRoot(), '_shared', 'fragments', `agent-rules.${resolvedStructure}.md`),
      'utf8',
    ),
  };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Deep-merges language/pm layers into an existing package.json. null deletes a key.
function mergeJson(base, extra) {
  if (Array.isArray(base) && Array.isArray(extra)) return [...new Set([...base, ...extra])];
  if (isPlainObject(base) && isPlainObject(extra)) {
    const output = { ...base };
    for (const [key, value] of Object.entries(extra)) {
      if (value === null) delete output[key];
      else output[key] = key in base ? mergeJson(base[key], value) : value;
    }
    return output;
  }
  return extra;
}

function sortDependencyBlocks(pkg) {
  for (const block of ['dependencies', 'devDependencies']) {
    if (pkg[block])
      pkg[block] = Object.fromEntries(
        Object.entries(pkg[block]).sort(([a], [b]) => a.localeCompare(b)),
      );
  }
  return pkg;
}

function safeDestination(base, relativePath) {
  const destination = path.resolve(base, relativePath);
  if (destination !== base && !destination.startsWith(`${base}${path.sep}`)) {
    throw new Error(`Template path escapes the destination: ${relativePath}`);
  }
  return destination;
}

function isTextFile(filename, buffer) {
  if (buffer.includes(0)) return false;
  const extension = path.extname(filename).toLowerCase();
  return TEXT_FILENAMES.has(filename) || TEXT_EXTENSIONS.has(extension) || extension === '';
}

function renderVariables(content, variables) {
  let output = content;
  for (const [key, value] of Object.entries(variables)) {
    if (value !== undefined) output = output.split(`{{${key}}}`).join(String(value));
  }
  return output;
}

function copyRecursive(source, destination, variables) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.isSymbolicLink())
      throw new Error(`Symbolic links are not supported in templates: ${entry.name}`);

    const sourcePath = path.join(source, entry.name);
    const outputName = RENAMED_FILES[entry.name] || entry.name;
    const destinationPath = path.join(destination, outputName);

    if (entry.isDirectory()) {
      fs.mkdirSync(destinationPath, { recursive: true });
      copyRecursive(sourcePath, destinationPath, variables);
      continue;
    }

    const buffer = fs.readFileSync(sourcePath);
    if (isTextFile(entry.name, buffer)) {
      const content = renderVariables(buffer.toString('utf8'), variables);
      if (entry.name === 'package.json' && fs.existsSync(destinationPath)) {
        const merged = mergeJson(
          JSON.parse(fs.readFileSync(destinationPath, 'utf8')),
          JSON.parse(content),
        );
        fs.writeFileSync(
          destinationPath,
          `${JSON.stringify(sortDependencyBlocks(merged), null, 2)}\n`,
        );
      } else {
        fs.writeFileSync(destinationPath, content);
      }
    } else {
      fs.copyFileSync(sourcePath, destinationPath);
    }

    // Preserve executable bits so Git hooks and shell scripts work after generation.
    const sourceMode = fs.statSync(sourcePath).mode;
    if ((sourceMode & 0o111) !== 0) {
      fs.chmodSync(destinationPath, sourceMode & 0o777);
    }
  }
}

// Layer order per template: files/ -> structures/<name>/files/ -> languages/<lang>/files/ -> pm/<pm>/files/.
// Parents are applied first, so children can override or (for package.json) merge.
function copyTemplateFiles(name, targetDirectory, variables, selection, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Circular template inheritance involving '${name}'.`);
  seen.add(name);
  const directory = path.join(templatesRoot(), name);
  const config = JSON.parse(fs.readFileSync(path.join(directory, '_structure.json'), 'utf8'));
  if (config.extends)
    copyTemplateFiles(config.extends, targetDirectory, variables, selection, seen);

  const layers = [
    path.join(directory, 'files'),
    path.join(directory, 'structures', selection.structure || 'deep', 'files'),
    path.join(directory, 'languages', selection.language, 'files'),
    path.join(directory, 'pm', selection.pm || 'none', 'files'),
  ];
  for (const layer of layers) {
    if (fs.existsSync(layer)) copyRecursive(layer, targetDirectory, variables);
  }
  seen.delete(name);
}

function applyExcludes(targetDirectory, excludes) {
  for (const relativePath of excludes) {
    fs.rmSync(safeDestination(targetDirectory, relativePath), {
      recursive: true,
      force: true,
    });
  }
}

function canPrompt(options) {
  return !options.yes && !process.env.CI && process.stdin.isTTY && process.stdout.isTTY;
}

async function collectInteractive(values, templates) {
  const prompts = await import('@clack/prompts');
  prompts.intro('Create a new project');
  prompts.note(
    'Answer a few questions to configure your project.\nUse the arrow keys to move, Enter to select, and Ctrl+C to cancel.',
    'Project setup wizard',
  );

  const check = (value) => {
    if (prompts.isCancel(value)) {
      prompts.cancel('Project creation cancelled.');
      throw new Error('Operation cancelled.');
    }
    return value;
  };
  const unique = (items) => [...new Set(items)];
  const typeLabel = (type) => PROJECT_TYPE_LABELS[type] || type;
  const supports = (template, language) =>
    template.languages.some((item) => languageSlug(item) === languageSlug(language));

  if (!values.template) {
    const projectType = check(
      await prompts.select({
        message: 'What type of project do you want to create?',
        options: unique(templates.map((template) => template.projectType)).map((type) => ({
          value: type,
          label: typeLabel(type),
        })),
      }),
    );

    const typeTemplates = templates.filter((template) => template.projectType === projectType);
    const languages = unique(typeTemplates.flatMap((template) => template.languages));
    let language;
    if (values.language) {
      language = languages.find((item) => languageSlug(item) === languageSlug(values.language));
      if (!language) {
        throw new Error(
          `No ${typeLabel(projectType).toLowerCase()} template supports '${values.language}'. Available: ${languages.join(', ')}.`,
        );
      }
    } else if (languages.length === 1) {
      language = languages[0];
    } else {
      language = check(
        await prompts.select({
          message: 'Which language do you want to use?',
          options: languages.map((name) => ({ value: name, label: name })),
        }),
      );
    }
    values.language = language;

    // Only frameworks that support the chosen language are offered (the compatibility rule).
    const languageTemplates = typeTemplates.filter((template) => supports(template, language));
    values.template = check(
      await prompts.select({
        message: 'Which framework or stack do you want to use?',
        options: languageTemplates.map((template) => ({
          value: template.name,
          label: template.framework,
          hint: template.description,
        })),
      }),
    );
  }

  const validatedLanguage = validateTemplateLanguage(values.template, values.language);
  if (validatedLanguage) values.language = validatedLanguage;
  const selected = templates.find((template) => template.name === values.template);

  if (!values.language) {
    values.language = check(
      await prompts.select({
        message: `Which language should ${selected.framework} use?`,
        options: selected.languages.map((name) => ({
          value: name,
          label: name,
        })),
      }),
    );
  }

  if (!values.projectName) {
    values.projectName = check(
      await prompts.text({
        message: 'What is your project name?',
        placeholder: 'my-project',
        validate: (value) => {
          if (!/^[a-z0-9-_]+$/i.test(value || '')) {
            return 'Use only letters, numbers, hyphens, and underscores.';
          }
          if (fs.existsSync(path.resolve(values.cwd, value)))
            return 'That directory already exists.';
          return undefined;
        },
      }),
    );
  }

  if (selected.ecosystem === 'node' && !values.pm) {
    values.pm = check(
      await prompts.select({
        message: 'Which package manager do you want to use?',
        initialValue: detectPackageManager(),
        options: PACKAGE_MANAGERS.map((manager) => ({
          value: manager,
          label: manager,
        })),
      }),
    );
  }

  if (!values.structure) {
    values.structure = check(
      await prompts.select({
        message: 'Which governance structure do you want?',
        initialValue: 'deep',
        options: [
          {
            value: 'deep',
            label: 'deep',
            hint: 'Full agent ruleset, team docs, and handoff workflows',
          },
          {
            value: 'light',
            label: 'light',
            hint: 'Minimal agent rules and docs for small projects',
          },
        ],
      }),
    );
  }

  if (values.git === undefined) {
    values.git = check(
      await prompts.confirm({
        message: 'Initialize a Git repository?',
        initialValue: true,
      }),
    );
  }

  if (values.install === undefined) {
    values.install = check(
      await prompts.confirm({
        message: 'Install dependencies now?',
        initialValue: true,
      }),
    );
  }

  const chosenLanguage = values.language
    ? selected.languages.find((item) => languageSlug(item) === languageSlug(values.language)) ||
      values.language
    : selected.language;
  prompts.note(
    [
      `Project type:  ${typeLabel(selected.projectType)}`,
      `Language:      ${chosenLanguage}`,
       `Framework:     ${selected.framework}`,
       `Project name:  ${values.projectName}`,
       `Structure:     ${values.structure}`,
       ...(selected.ecosystem === 'node' ? [`Installer:     ${values.pm}`] : []),
      `Git:           ${values.git ? 'yes' : 'no'}`,
      `Install now:   ${values.install ? 'yes' : 'no'}`,
    ].join('\n'),
    'Review your project',
  );
  const confirmed = check(
    await prompts.confirm({
      message: 'Create this project?',
      initialValue: true,
    }),
  );
  if (!confirmed) {
    prompts.cancel('Project creation cancelled. No files were created.');
    throw new Error('Operation cancelled.');
  }

  prompts.outro('Creating your project...');
  return values;
}

function runCommand(command, cwd, allowFailure = false) {
  console.log(`\n> ${command}`);
  try {
    execSync(command, { cwd, stdio: 'inherit' });
  } catch (error) {
    if (allowFailure) {
      console.warn(`Warning: audit command failed; project creation will continue.`);
      return;
    }
    throw new Error(`Command failed in ${cwd}: ${command}`, { cause: error });
  }
}

function generateProject({ template, projectName, pm, language, structure, git, install, cwd }) {
  validateProjectName(projectName);
  const resolvedStructure = resolveStructure(structure);

  const templates = listTemplates().map((item) => item.name);
  if (!templates.includes(template)) {
    throw new Error(
      `Unknown template '${template}'. Run init-proj --list to see available templates.`,
    );
  }

  const config = loadConfig(template, new Set(), resolvedStructure);
  const resolvedLanguage = resolveLanguage(config, language, template);

  const isNode = config.ecosystem === 'node';
  const resolvedPm = isNode ? pm || detectPackageManager() : pm || 'npm';
  if (isNode) {
    if (!PACKAGE_MANAGERS.includes(resolvedPm)) {
      throw new Error(`Unsupported package manager '${resolvedPm}'.`);
    }
    const allowed = config.rules && config.rules.packageManagers;
    if (allowed && !allowed.includes(resolvedPm)) {
      throw new Error(`'${template}' supports only these package managers: ${allowed.join(', ')}.`);
    }
  }

  if (install) {
    const missing = missingRequirements(config);
    if (missing.length) {
      const lines = missing.map(
        (item) => `  - ${item.command}${item.hint ? `: ${item.hint}` : ''}`,
      );
      throw new Error(
        `'${template}' needs tools that are not installed:\n${lines.join('\n')}\nInstall them, or re-run with --no-install to only copy the files.`,
      );
    }
  }

  const targetDirectory = path.resolve(cwd, projectName);
  if (fs.existsSync(targetDirectory)) throw new Error(`Directory '${projectName}' already exists.`);

  const variables = buildVariables({
    projectName,
    pm: resolvedPm,
    language: resolvedLanguage,
    languageLabel: displayLanguage(config, resolvedLanguage),
    structure: resolvedStructure,
  });
  fs.mkdirSync(targetDirectory, { recursive: true });

  // Generators such as `flutter create` run first, so template files can refine their output.
  if (install) {
    for (const command of config.bootstrap) {
      runCommand(renderVariables(command, variables), targetDirectory);
    }
  }

  for (const directory of config.directories) {
    fs.mkdirSync(safeDestination(targetDirectory, directory), {
      recursive: true,
    });
  }
  copyTemplateFiles(template, targetDirectory, variables, {
    language: variables.language,
    structure: resolvedStructure,
    pm: isNode ? resolvedPm : undefined,
  });
  applyExcludes(targetDirectory, config.exclude);

  if (git) {
    console.log('\nInitializing Git repository...');
    execFileSync('git', ['init', '--initial-branch=main'], {
      cwd: targetDirectory,
      stdio: 'inherit',
    });
  }

  if (install) {
    for (const command of config.postInstall) {
      runCommand(renderVariables(command, variables), targetDirectory);
    }
    if (config.audit) runCommand(renderVariables(config.audit, variables), targetDirectory, true);
  }

  console.log(
    `\nSuccessfully initialized ${projectName} using ${template} (${resolvedLanguage}, ${resolvedStructure} structure).`,
  );
  if (!install && config.bootstrap.length) {
    console.log('\nDependency installation was skipped. Run these first:');
    for (const command of [...config.bootstrap, ...config.postInstall]) {
      console.log(`  ${renderVariables(command, variables)}`);
    }
  }
  if (config.nextSteps.length) {
    console.log('\nNext steps:');
    for (const step of config.nextSteps) {
      console.log(`  ${renderVariables(step, variables)}`);
    }
  }
  return targetDirectory;
}

function printTemplateList(templates, updateInfo) {
  const width = (key, min, fallback = '') =>
    Math.max(min, ...templates.map((item) => String(item[key] ?? fallback).length));
  const nameWidth = width('name', 8);
  const typeWidth = width('projectType', 4);
  const languageWidth = width('languages', 9, []);
  const managerWidth = width('packageManagers', 16, []);
  console.log(
    `${'TEMPLATE'.padEnd(nameWidth)}  ${'TYPE'.padEnd(typeWidth)}  ${'LANGUAGES'.padEnd(languageWidth)}  ${'PACKAGE MANAGERS'.padEnd(managerWidth)}  DESCRIPTION`,
  );
  for (const template of templates) {
    const languages = template.languages.join(', ');
    const managers = (template.packageManagers || []).join(', ');
    console.log(
      `${template.name.padEnd(nameWidth)}  ${template.projectType.padEnd(typeWidth)}  ${languages.padEnd(languageWidth)}  ${managers.padEnd(managerWidth)}  ${template.description}`,
    );
  }
  console.log(
    '\nA template only accepts the languages listed for it (for example, NestJS is TypeScript-only).',
  );
  console.log(`Structures: ${STRUCTURES.join(', ')} (deep is the default).`);
  if (updateInfo && updateInfo.isNewer) printUpdateNotice(updateInfo);
}

async function main(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  const templates = listTemplates();

  if (options.help) {
    console.log(usage(templates));
    return;
  }

  const explicitUpdate = Boolean(options.update);
  const explicitCheck = Boolean(options.checkUpdate);
  const metadata = readPackageMetadata();
  let updateInfo = null;

  if (
    isUpdateCheckEnabled(
      {
        noUpdateCheck: options.noUpdateCheck,
        checkUpdate: explicitCheck,
        update: explicitUpdate,
      },
      process.env,
      process.stdout,
    )
  ) {
    updateInfo = await checkForUpdates({
      currentVersion: metadata.version,
      localTemplates: templates.map((item) => item.name),
      force: explicitUpdate || explicitCheck,
      ttlMs: updateTtlMs(process.env),
      env: process.env,
    });
  }

  if (explicitCheck) {
    if (options.noUpdateCheck) {
      console.log('Update check skipped (--no-update-check).');
    } else if (!updateInfo || !updateInfo.checked) {
      console.log('Unable to check for updates right now (offline?).');
    } else if (!updateInfo.isNewer) {
      console.log(`Already up to date (${metadata.version}).`);
      if (updateInfo.newTemplates.length) {
        console.log(`New templates available: ${updateInfo.newTemplates.join(', ')}`);
      }
    } else {
      printUpdateNotice(updateInfo);
    }
    return;
  }

  if (explicitUpdate) {
    if (options.noUpdateCheck) {
      console.log('Update check skipped (--no-update-check); upgrading to @latest.');
    } else if (updateInfo && !updateInfo.isNewer) {
      console.log(`Already up to date (${metadata.version}).`);
      return;
    } else if (!updateInfo || !updateInfo.checked) {
      console.log('Unable to check for updates; attempting upgrade to @latest.');
    }

    const updateArgs = stripUpdateArgs(argv);
    const result = selfUpdate({
      packageName: metadata.name,
      args: updateArgs,
      pm: detectPackageManager(),
      env: process.env,
    });
    if (result.status !== 0) {
      process.exitCode = result.status || 1;
      return;
    }

    const latestVersion = updateInfo && updateInfo.checked ? updateInfo.latestVersion : 'latest';
    writeUpdateCache(updateCachePath(process.env), {
      lastCheckedAt: Date.now(),
      latestVersion,
      latestTemplates: [
        ...new Set([...templates.map((item) => item.name), ...(updateInfo?.newTemplates || [])]),
      ],
    });

    const hasScaffoldArgs = updateArgs.some(
      (arg) => !arg.startsWith('-') && arg !== 'update',
    );
    if (hasScaffoldArgs) {
      process.exitCode = relaunchUpdated(updateArgs, { env: process.env });
      return;
    }
    console.log(`Updated ${metadata.name} to ${latestVersion}.`);
    return;
  }

  if (options.list) {
    printTemplateList(templates, updateInfo);
    return;
  }

  if (updateInfo && updateInfo.isNewer) printUpdateNotice(updateInfo);

  const values = {
    template: options.template || options.positionals[0],
    projectName: options.template ? options.positionals[0] : options.positionals[1],
    pm: options.pm,
    language: options.language,
    structure: options.structure,
    git: options.git,
    install: options.install,
    cwd: process.cwd(),
  };

  if (canPrompt(options)) {
    if (updateInfo && updateInfo.isNewer && !options.yes && !options.noUpdateCheck) {
      const accepted = await promptUpdate(metadata.name, updateInfo.latestVersion);
      if (accepted) {
        const result = selfUpdate({
          packageName: metadata.name,
          args: argv,
          pm: detectPackageManager(),
          env: process.env,
        });
        if (result.status === 0) {
          writeUpdateCache(updateCachePath(process.env), {
            lastCheckedAt: Date.now(),
            latestVersion: updateInfo.latestVersion,
            latestTemplates: [
              ...new Set([
                ...templates.map((item) => item.name),
                ...updateInfo.newTemplates,
              ]),
            ],
          });
          process.exitCode = relaunchUpdated(argv, { env: process.env });
          return;
        }
        console.error('Update failed; continuing with the installed version.');
      }
    }
    await collectInteractive(values, templates);
  } else {
    if (!values.template || !values.projectName) {
      console.error('Template and project name are required in non-interactive mode.\n');
      console.error(usage(templates));
      process.exitCode = 1;
      return;
    }
    values.pm = values.pm || detectPackageManager();
    values.git = values.git ?? false;
    values.install = values.install ?? true;
  }

  const validatedLanguage = validateTemplateLanguage(values.template, values.language);
  if (validatedLanguage && !values.language) values.language = validatedLanguage;

  generateProject({
    ...values,
    cwd: values.cwd,
  });
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`\nError: ${error.message}`);
    if (process.env.DEBUG && error.stack) console.error(error.stack);
    process.exitCode = 1;
  });
}

module.exports = {
  checkForUpdates,
  compareSemver,
  detectEphemeralRunner,
  detectPackageManager,
  diffNewTemplates,
  fetchLatestPackageInfo,
  generateProject,
  globalUpgradeCommand,
  isUpdateCheckEnabled,
  languageSlug,
  listTemplates,
  loadConfig,
  mergeJson,
  missingRequirements,
  parseArgs,
  parseSemver,
  printUpdateNotice,
  readPackageMetadata,
  readUpdateCache,
  relaunchUpdated,
  resolveLanguage,
  resolveStructure,
  selfUpdate,
  stripUpdateArgs,
  updateCachePath,
  updateTtlMs,
  validateProjectName,
  validateTemplateLanguage,
  writeUpdateCache,
};
