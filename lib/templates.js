'use strict';

/**
 * Gitignore rule templates organized by category.
 * Each returns an array of lines (rules + comments).
 */

const templates = {
  // === Languages ===
  'Node.js': () => [
    '# Node.js',
    'node_modules/',
    'npm-debug.log*',
    'yarn-debug.log*',
    'yarn-error.log*',
    'lerna-debug.log*',
    '.pnpm-debug.log*',
    '.npm',
    '.yarn/cache',
    '.yarn/unplugged',
    '.yarn/build-state.yml',
    '.yarn/install-state.gz',
    '.pnp.*',
    'dist/',
    'build/',
    '*.tsbuildinfo',
  ],

  'TypeScript': () => [
    '# TypeScript',
    '*.tsbuildinfo',
    '*.js.map',
    'dist/',
  ],

  'Python': () => [
    '# Python',
    '__pycache__/',
    '*.py[cod]',
    '*$py.class',
    '*.so',
    '.Python',
    'venv/',
    'env/',
    '.venv/',
    'ENV/',
    'pip-log.txt',
    'pip-delete-this-directory.txt',
    '*.egg-info/',
    '.eggs/',
    'dist/',
    'build/',
    'develop-eggs/',
    '.installed.cfg',
    '*.egg',
    'MANIFEST',
    '.mypy_cache/',
    '.pytest_cache/',
    '.ruff_cache/',
    'htmlcov/',
    '.tox/',
    '.nox/',
    '.coverage',
    '.coverage.*',
    'coverage.xml',
    '*.cover',
    '*.py,cover',
    '.hypothesis/',
    'celerybeat-schedule',
    '*.sage.py',
  ],

  'Go': () => [
    '# Go',
    '*.exe',
    '*.exe~',
    '*.dll',
    '*.so',
    '*.dylib',
    '*.test',
    '*.out',
    'vendor/',
    'go.work',
  ],

  'Rust': () => [
    '# Rust',
    'target/',
    '*.rs.bk',
    'Cargo.lock',
  ],

  'Java': () => [
    '# Java',
    '*.class',
    '*.log',
    '*.jar',
    '*.war',
    '*.ear',
    '*.nar',
    '*.zip',
    '*.tar.gz',
    '*.rar',
    'target/',
    'build/',
    '.gradle/',
    'gradle-app.setting',
    '!gradle-wrapper.jar',
    '.gradletasknamecache',
    'out/',
    'bin/',
    '.apt_generated',
    '.classpath',
    '.factorypath',
    '.project',
    '.settings',
    '.springBeans',
    '.sts4-cache',
    'hs_err_pid*',
    'replay_pid*',
  ],

  'Ruby': () => [
    '# Ruby',
    '*.gem',
    '*.rbc',
    '/.config',
    '/coverage/',
    '/InstalledFiles',
    '/pkg/',
    '/spec/reports/',
    '/spec/examples.txt',
    '/test/tmp/',
    '/test/version_tmp/',
    '/tmp/',
    '.byebug_history',
    '.dat*',
    '.repl_history',
    'build/',
    '*.bridgesupport',
    'vendor/bundle/',
    '.bundle/',
    'Gemfile.lock',
  ],

  'PHP': () => [
    '# PHP',
    '/vendor/',
    'composer.phar',
    '.phpunit.result.cache',
    '*.phpunit.cache',
    '.php-cs-fixer.cache',
    '*.log',
  ],

  'Swift': () => [
    '# Swift / Xcode',
    'DerivedData/',
    '*.hmap',
    '*.ipa',
    '*.dSYM.zip',
    '*.dSYM',
    'Pods/',
    '*.xcuserstate',
    'xcuserdata/',
    '*.moved-aside',
    '.build/',
    'Package.resolved',
    '.swiftpm/',
  ],

  'C/C++': () => [
    '# C / C++',
    '*.o',
    '*.obj',
    '*.so',
    '*.dylib',
    '*.dll',
    '*.a',
    '*.lib',
    '*.exe',
    '*.out',
    '*.app',
    '*.dSYM/',
    'build/',
    'cmake-build-*/',
    'CMakeFiles/',
    'CMakeCache.txt',
    'cmake_install.cmake',
    'Makefile.in',
  ],

  '.NET': () => [
    '# .NET',
    '[Bb]in/',
    '[Oo]bj/',
    '[Dd]ebug/',
    '[Rr]elease/',
    'x64/',
    'x86/',
    'bld/',
    '[Ll]og/',
    '[Ll]ogs/',
    '*.suo',
    '*.user',
    '*.userosscache',
    '*.sln.docstates',
    '*.nupkg',
    '*.snupkg',
    'project.lock.json',
    'project.fragment.lock.json',
    'artifacts/',
    '.vs/',
    'packages/',
    '*.nuget.props',
    '*.nuget.targets',
  ],

  'Dart': () => [
    '# Dart / Flutter',
    '.dart_tool/',
    '.packages',
    'build/',
    '.flutter-plugins',
    '.flutter-plugins-dependencies',
    '*.iml',
    'pubspec.lock',
  ],

  'Elixir': () => [
    '# Elixir',
    '/_build/',
    '/deps/',
    '/doc/',
    '*.ez',
    '*.beam',
    '/config/*.secret.exs',
    '.fetch',
    'erl_crash.dump',
  ],

  // === IDEs ===
  'VS Code': () => [
    '# VS Code',
    '.vscode/*',
    '!.vscode/settings.json',
    '!.vscode/tasks.json',
    '!.vscode/launch.json',
    '!.vscode/extensions.json',
    '!.vscode/*.code-snippets',
    '.history/',
    '*.vsix',
  ],

  'JetBrains': () => [
    '# JetBrains',
    '.idea/',
    '*.iml',
    '*.iws',
    '*.ipr',
    'cmake-build-*/',
    'out/',
  ],

  'Vim': () => [
    '# Vim',
    '[._]*.s[a-v][a-z]',
    '!*.svg',
    '[._]*.sw[a-p]',
    '[._]s[a-rt-v][a-z]',
    '[._]ss[a-gi-z]',
    '[._]sw[a-p]',
    'Session.vim',
    'Sessionx.vim',
    '.netrwhist',
    '*~',
    'tags',
    '[._]*.un~',
  ],

  'Emacs': () => [
    '# Emacs',
    '*~',
    '\\#*\\#',
    '/.emacs.desktop',
    '/.emacs.desktop.lock',
    '*.elc',
    'auto-save-list',
    'tramp',
    '.\\#*',
    '.org-id-locations',
    '*_archive',
    '*_flymake.*',
    '/eshell/history',
    '/eshell/lastdir',
    '/elpa/',
    '*.rel',
    '/auto/',
    '.cask/',
    'flycheck_*.el',
    '.projectile',
  ],

  'Sublime Text': () => [
    '# Sublime Text',
    '*.tmlanguage.cache',
    '*.tmPreferences.cache',
    '*.stTheme.cache',
    '*.sublime-workspace',
    '*.sublime-project',
    'sftp-config.json',
    'sftp-config-alt*.json',
    'Package Control.last-run',
    'Package Control.ca-list',
    'Package Control.ca-bundle',
    'Package Control.system-ca-bundle',
    'Package Control.cache/',
    'Package Control.ca-certs/',
    'bh_unicode_properties.cache',
    'GitHub.sublime-settings',
  ],

  'Xcode': () => [
    '# Xcode',
    'DerivedData/',
    'build/',
    '*.pbxuser',
    '!default.pbxuser',
    '*.mode1v3',
    '!default.mode1v3',
    '*.mode2v3',
    '!default.mode2v3',
    '*.perspectivev3',
    '!default.perspectivev3',
    'xcuserdata/',
    '*.xcscmblueprint',
    '*.xccheckout',
  ],

  'Fleet': () => [
    '# Fleet',
    '.fleet/',
  ],

  // === OS ===
  'macOS': () => [
    '# macOS',
    '.DS_Store',
    '.AppleDouble',
    '.LSOverride',
    'Icon',
    '._*',
    '.DocumentRevisions-V100',
    '.fseventsd',
    '.Spotlight-V100',
    '.TemporaryItems',
    '.Trashes',
    '.VolumeIcon.icns',
    '.com.apple.timemachine.donotpresent',
    '.AppleDB',
    '.AppleDesktop',
    'Network Trash Folder',
    'Temporary Items',
    '.apdisk',
  ],

  'Windows': () => [
    '# Windows',
    'Thumbs.db',
    'Thumbs.db:encryptable',
    'ehthumbs.db',
    'ehthumbs_vista.db',
    '*.stackdump',
    '[Dd]esktop.ini',
    '$RECYCLE.BIN/',
    '*.cab',
    '*.msi',
    '*.msix',
    '*.msm',
    '*.msp',
    '*.lnk',
  ],

  'Linux': () => [
    '# Linux',
    '*~',
    '.fuse_hidden*',
    '.directory',
    '.Trash-*',
    '.nfs*',
  ],

  // === Tools ===
  'Docker': () => [
    '# Docker',
    '.docker/',
  ],

  'Terraform': () => [
    '# Terraform',
    '.terraform/',
    '*.tfstate',
    '*.tfstate.*',
    'crash.log',
    'crash.*.log',
    '*.tfvars',
    '!*.tfvars.example',
    'override.tf',
    'override.tf.json',
    '*_override.tf',
    '*_override.tf.json',
    '.terraformrc',
    'terraform.rc',
  ],

  'Vercel': () => [
    '# Vercel',
    '.vercel/',
  ],

  'Netlify': () => [
    '# Netlify',
    '.netlify/',
  ],

  'Coverage': () => [
    '# Test Coverage',
    'coverage/',
    '.nyc_output/',
    '*.lcov',
    'htmlcov/',
  ],

  'Storybook': () => [
    '# Storybook',
    'storybook-static/',
  ],

  'Jupyter': () => [
    '# Jupyter',
    '.ipynb_checkpoints/',
  ],

  'Vagrant': () => [
    '# Vagrant',
    '.vagrant/',
  ],

  // === Frameworks ===
  'Next.js': () => [
    '# Next.js',
    '.next/',
    'out/',
  ],

  'Nuxt': () => [
    '# Nuxt',
    '.nuxt/',
    '.output/',
  ],

  'Angular': () => [
    '# Angular',
    '.angular/',
  ],

  'SvelteKit': () => [
    '# SvelteKit',
    '.svelte-kit/',
  ],

  'Gatsby': () => [
    '# Gatsby',
    '.cache/',
    'public/',
  ],

  'Nx': () => [
    '# Nx',
    '.nx/',
  ],

  'Django': () => [
    '# Django',
    '*.log',
    'local_settings.py',
    'db.sqlite3',
    'db.sqlite3-journal',
    'media/',
    'staticfiles/',
  ],

  'Laravel': () => [
    '# Laravel',
    '/vendor/',
    '/node_modules/',
    '/public/hot',
    '/public/storage',
    '/storage/*.key',
    'Homestead.json',
    'Homestead.yaml',
    'auth.json',
  ],

  'Rails': () => [
    '# Rails',
    '/log/*',
    '/tmp/*',
    '!/log/.keep',
    '!/tmp/.keep',
    '/storage/*',
    '!/storage/.keep',
    'public/assets',
    '.byebug_history',
    '/config/master.key',
    '/config/credentials/*.key',
  ],

  'Spring Boot': () => [
    '# Spring Boot',
    'target/',
    '!.mvn/wrapper/maven-wrapper.jar',
    '!**/src/main/**/target/',
    '!**/src/test/**/target/',
  ],

  'Expo': () => [
    '# Expo',
    '.expo/',
    'dist/',
    'web-build/',
  ],

  'Turborepo': () => [
    '# Turborepo',
    '.turbo/',
  ],
};

// Common patterns always included
const commonPatterns = [
  '# Environment files',
  '.env',
  '.env.*',
  '!.env.example',
  '!.env.template',
  '',
  '# Logs',
  'logs/',
  '*.log',
  '',
  '# Runtime',
  'pids/',
  '*.pid',
  '*.seed',
  '*.pid.lock',
  '',
  '# Misc',
  '.cache/',
  'tmp/',
  'temp/',
];

function getTemplate(name) {
  const fn = templates[name];
  return fn ? fn() : null;
}

function getAllTemplateNames() {
  return Object.keys(templates);
}

module.exports = { getTemplate, getAllTemplateNames, commonPatterns };
