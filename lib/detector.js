'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Scans a project directory and detects languages, frameworks, IDEs, OS, and tools.
 * Returns a structured detection result.
 */
function detectProject(dir) {
  const entries = safeReaddir(dir);
  const fileSet = new Set(entries);
  const result = {
    languages: [],
    frameworks: [],
    ides: [],
    os: detectOS(),
    tools: [],
    buildDirs: [],
    secrets: [],
  };

  // Read package.json for deeper Node.js analysis
  let pkg = null;
  if (fileSet.has('package.json')) {
    try {
      pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    } catch {}
  }

  // --- Language detection ---
  detectLanguages(dir, fileSet, entries, pkg, result);

  // --- Framework detection ---
  detectFrameworks(dir, fileSet, pkg, result);

  // --- IDE detection ---
  detectIDEs(dir, fileSet, entries, result);

  // --- Tool detection ---
  detectTools(dir, fileSet, entries, result);

  // --- Secret/env detection ---
  detectSecrets(dir, entries, result);

  // Deduplicate
  for (const key of ['languages', 'frameworks', 'ides', 'tools', 'buildDirs']) {
    result[key] = [...new Set(result[key])];
  }

  return result;
}

function safeReaddir(dir) {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

function detectOS() {
  const platform = process.platform;
  const os = [];
  if (platform === 'darwin') os.push('macOS');
  else if (platform === 'win32') os.push('Windows');
  else if (platform === 'linux') os.push('Linux');
  // Always include all OS patterns for portability
  return ['macOS', 'Windows', 'Linux'];
}

function hasExtension(entries, ext) {
  return entries.some(e => e.endsWith(ext));
}

function hasAnyFile(fileSet, files) {
  return files.some(f => fileSet.has(f));
}

function detectLanguages(dir, fileSet, entries, pkg, result) {
  // Node.js / JavaScript / TypeScript
  if (fileSet.has('package.json') || fileSet.has('node_modules') || hasExtension(entries, '.js') || hasExtension(entries, '.mjs')) {
    result.languages.push('Node.js');
  }
  if (fileSet.has('tsconfig.json') || hasExtension(entries, '.ts') || hasExtension(entries, '.tsx')) {
    result.languages.push('TypeScript');
  }

  // Python
  if (hasAnyFile(fileSet, ['requirements.txt', 'setup.py', 'pyproject.toml', 'Pipfile', 'setup.cfg', 'tox.ini', 'poetry.lock']) || hasExtension(entries, '.py')) {
    result.languages.push('Python');
  }

  // Go
  if (fileSet.has('go.mod') || fileSet.has('go.sum') || hasExtension(entries, '.go')) {
    result.languages.push('Go');
  }

  // Rust
  if (fileSet.has('Cargo.toml') || fileSet.has('Cargo.lock') || hasExtension(entries, '.rs')) {
    result.languages.push('Rust');
  }

  // Java / Kotlin
  if (hasAnyFile(fileSet, ['pom.xml', 'build.gradle', 'build.gradle.kts', 'gradlew', '.gradle']) || hasExtension(entries, '.java') || hasExtension(entries, '.kt')) {
    result.languages.push('Java');
  }

  // Ruby
  if (hasAnyFile(fileSet, ['Gemfile', 'Rakefile', '.ruby-version', 'Gemfile.lock']) || hasExtension(entries, '.rb')) {
    result.languages.push('Ruby');
  }

  // PHP
  if (hasAnyFile(fileSet, ['composer.json', 'composer.lock', 'artisan']) || hasExtension(entries, '.php')) {
    result.languages.push('PHP');
  }

  // Swift
  if (hasAnyFile(fileSet, ['Package.swift', '*.xcodeproj', '*.xcworkspace']) || hasExtension(entries, '.swift')) {
    // Also check for .xcodeproj / .xcworkspace dirs
    if (entries.some(e => e.endsWith('.xcodeproj') || e.endsWith('.xcworkspace'))) {
      result.languages.push('Swift');
    } else if (fileSet.has('Package.swift') || hasExtension(entries, '.swift')) {
      result.languages.push('Swift');
    }
  }

  // C / C++
  if (hasAnyFile(fileSet, ['CMakeLists.txt', 'Makefile', 'configure', 'configure.ac', 'meson.build']) ||
      hasExtension(entries, '.c') || hasExtension(entries, '.cpp') || hasExtension(entries, '.h') || hasExtension(entries, '.hpp')) {
    result.languages.push('C/C++');
  }

  // .NET / C#
  if (hasExtension(entries, '.csproj') || hasExtension(entries, '.sln') || hasExtension(entries, '.cs') ||
      hasExtension(entries, '.fsproj') || hasExtension(entries, '.vbproj') || fileSet.has('global.json')) {
    result.languages.push('.NET');
  }

  // Dart / Flutter
  if (fileSet.has('pubspec.yaml') || hasExtension(entries, '.dart')) {
    result.languages.push('Dart');
  }

  // Elixir
  if (fileSet.has('mix.exs') || hasExtension(entries, '.ex') || hasExtension(entries, '.exs')) {
    result.languages.push('Elixir');
  }
}

function detectFrameworks(dir, fileSet, pkg, result) {
  // Next.js
  if (fileSet.has('next.config.js') || fileSet.has('next.config.mjs') || fileSet.has('next.config.ts') ||
      (pkg && pkg.dependencies && pkg.dependencies.next)) {
    result.frameworks.push('Next.js');
    result.buildDirs.push('.next');
  }

  // Nuxt
  if (fileSet.has('nuxt.config.js') || fileSet.has('nuxt.config.ts') ||
      (pkg && pkg.dependencies && pkg.dependencies.nuxt)) {
    result.frameworks.push('Nuxt');
    result.buildDirs.push('.nuxt', '.output');
  }

  // Vite
  if (fileSet.has('vite.config.js') || fileSet.has('vite.config.ts') ||
      (pkg && pkg.devDependencies && pkg.devDependencies.vite)) {
    result.frameworks.push('Vite');
  }

  // React (Create React App)
  if (pkg && pkg.dependencies && pkg.dependencies['react-scripts']) {
    result.frameworks.push('Create React App');
    result.buildDirs.push('build');
  }

  // Angular
  if (fileSet.has('angular.json') || (pkg && pkg.dependencies && pkg.dependencies['@angular/core'])) {
    result.frameworks.push('Angular');
    result.buildDirs.push('.angular');
  }

  // Vue CLI
  if (fileSet.has('vue.config.js') || (pkg && pkg.dependencies && pkg.dependencies.vue)) {
    result.frameworks.push('Vue');
  }

  // Svelte / SvelteKit
  if (fileSet.has('svelte.config.js') || fileSet.has('svelte.config.ts')) {
    result.frameworks.push('SvelteKit');
    result.buildDirs.push('.svelte-kit');
  }

  // Remix
  if (pkg && pkg.dependencies && pkg.dependencies['@remix-run/node']) {
    result.frameworks.push('Remix');
  }

  // Astro
  if (fileSet.has('astro.config.mjs') || fileSet.has('astro.config.ts') ||
      (pkg && pkg.dependencies && pkg.dependencies.astro)) {
    result.frameworks.push('Astro');
  }

  // Django
  if (fileSet.has('manage.py') || fileSet.has('django') || fileSet.has('settings.py')) {
    result.frameworks.push('Django');
  }

  // Flask
  if (fileSet.has('wsgi.py') || fileSet.has('app.py')) {
    // Check if Flask is in requirements
    const reqPath = path.join(dir, 'requirements.txt');
    if (fileSet.has('requirements.txt')) {
      try {
        const reqs = fs.readFileSync(reqPath, 'utf8');
        if (/flask/i.test(reqs)) result.frameworks.push('Flask');
      } catch {}
    }
  }

  // Rails
  if (fileSet.has('Gemfile') && fileSet.has('config') && fileSet.has('app')) {
    try {
      const gemfile = fs.readFileSync(path.join(dir, 'Gemfile'), 'utf8');
      if (/rails/i.test(gemfile)) result.frameworks.push('Rails');
    } catch {}
  }

  // Laravel
  if (fileSet.has('artisan') && fileSet.has('composer.json')) {
    result.frameworks.push('Laravel');
  }

  // Spring Boot
  if (fileSet.has('pom.xml')) {
    try {
      const pom = fs.readFileSync(path.join(dir, 'pom.xml'), 'utf8');
      if (/spring-boot/i.test(pom)) result.frameworks.push('Spring Boot');
    } catch {}
  }

  // Expo
  if (fileSet.has('app.json') && pkg && pkg.dependencies && pkg.dependencies.expo) {
    result.frameworks.push('Expo');
  }

  // Gatsby
  if (fileSet.has('gatsby-config.js') || fileSet.has('gatsby-config.ts')) {
    result.frameworks.push('Gatsby');
    result.buildDirs.push('.cache', 'public');
  }

  // Turborepo
  if (fileSet.has('turbo.json')) {
    result.frameworks.push('Turborepo');
  }

  // Nx
  if (fileSet.has('nx.json')) {
    result.frameworks.push('Nx');
    result.buildDirs.push('.nx');
  }

  // Read package.json for build output dirs
  if (pkg && pkg.scripts) {
    const scripts = Object.values(pkg.scripts).join(' ');
    if (/\bout\b/.test(scripts) || /--outDir\s+(\S+)/.test(scripts)) {
      const match = scripts.match(/--outDir\s+(\S+)/);
      if (match) result.buildDirs.push(match[1]);
    }
    if (/\bdist\b/.test(scripts)) result.buildDirs.push('dist');
    if (/\bbuild\b/.test(scripts) && !result.buildDirs.includes('build')) {
      // Only add build if not already detected
    }
  }
}

function detectIDEs(dir, fileSet, entries, result) {
  if (fileSet.has('.vscode') || fileSet.has('.vscode-server')) result.ides.push('VS Code');
  if (fileSet.has('.idea') || entries.some(e => e.endsWith('.iml'))) result.ides.push('JetBrains');
  if (fileSet.has('.vim') || fileSet.has('.vimrc') || fileSet.has('.nvim') || fileSet.has('.nvimrc')) result.ides.push('Vim');
  if (fileSet.has('.emacs') || fileSet.has('.emacs.d')) result.ides.push('Emacs');
  if (fileSet.has('.sublime-project') || fileSet.has('.sublime-workspace') || entries.some(e => e.endsWith('.sublime-project'))) result.ides.push('Sublime Text');
  if (entries.some(e => e.endsWith('.xcodeproj') || e.endsWith('.xcworkspace'))) result.ides.push('Xcode');
  if (fileSet.has('.fleet')) result.ides.push('Fleet');

  // Always include VS Code and JetBrains as common IDEs
  if (!result.ides.includes('VS Code')) result.ides.push('VS Code');
  if (!result.ides.includes('JetBrains')) result.ides.push('JetBrains');
}

function detectTools(dir, fileSet, entries, result) {
  // Docker
  if (fileSet.has('Dockerfile') || fileSet.has('docker-compose.yml') || fileSet.has('docker-compose.yaml') || fileSet.has('.dockerignore')) {
    result.tools.push('Docker');
  }

  // Terraform
  if (hasExtension(entries, '.tf') || fileSet.has('.terraform')) {
    result.tools.push('Terraform');
  }

  // GitHub Actions
  if (fileSet.has('.github')) {
    result.tools.push('GitHub Actions');
  }

  // Vercel
  if (fileSet.has('.vercel') || fileSet.has('vercel.json')) {
    result.tools.push('Vercel');
  }

  // Netlify
  if (fileSet.has('netlify.toml') || fileSet.has('.netlify')) {
    result.tools.push('Netlify');
  }

  // AWS
  if (fileSet.has('.aws') || fileSet.has('serverless.yml') || fileSet.has('sam-template.yaml') || fileSet.has('cdk.json')) {
    result.tools.push('AWS');
  }

  // Yarn / pnpm / Bun
  if (fileSet.has('yarn.lock') || fileSet.has('.yarnrc.yml')) result.tools.push('Yarn');
  if (fileSet.has('pnpm-lock.yaml') || fileSet.has('pnpm-workspace.yaml')) result.tools.push('pnpm');
  if (fileSet.has('bun.lockb') || fileSet.has('bunfig.toml')) result.tools.push('Bun');

  // ESLint / Prettier
  if (entries.some(e => e.startsWith('.eslint'))) result.tools.push('ESLint');
  if (entries.some(e => e.startsWith('.prettier'))) result.tools.push('Prettier');

  // Husky
  if (fileSet.has('.husky')) result.tools.push('Husky');

  // Coverage
  if (fileSet.has('coverage') || fileSet.has('.nyc_output') || fileSet.has('.c8rc')) result.tools.push('Coverage');

  // Storybook
  if (fileSet.has('.storybook')) {
    result.tools.push('Storybook');
    result.buildDirs.push('storybook-static');
  }

  // Jupyter
  if (hasExtension(entries, '.ipynb') || fileSet.has('.ipynb_checkpoints')) result.tools.push('Jupyter');

  // Vagrant
  if (fileSet.has('Vagrantfile')) result.tools.push('Vagrant');

  // Ansible
  if (fileSet.has('ansible.cfg') || fileSet.has('playbook.yml')) result.tools.push('Ansible');
}

function detectSecrets(dir, entries, result) {
  const secretPatterns = [
    { pattern: /^\.env$/, name: '.env' },
    { pattern: /^\.env\..+/, name: '.env.*' },
    { pattern: /\.pem$/, name: 'PEM key' },
    { pattern: /\.key$/, name: 'Private key' },
    { pattern: /\.p12$/, name: 'PKCS12 cert' },
    { pattern: /\.pfx$/, name: 'PFX cert' },
    { pattern: /^id_rsa/, name: 'SSH private key' },
    { pattern: /^id_ed25519$/, name: 'SSH private key' },
    { pattern: /^\.htpasswd$/, name: 'htpasswd' },
    { pattern: /^\.netrc$/, name: 'netrc credentials' },
    { pattern: /^credentials\.json$/, name: 'Google credentials' },
    { pattern: /^service[_-]?account.*\.json$/i, name: 'Service account key' },
    { pattern: /^\.npmrc$/, name: 'npm config (may contain tokens)' },
    { pattern: /^\.pypirc$/, name: 'PyPI credentials' },
    { pattern: /^wp-config\.php$/, name: 'WordPress config' },
    { pattern: /^secrets?\.(ya?ml|json|toml)$/i, name: 'Secrets file' },
    { pattern: /^\.aws\/credentials$/, name: 'AWS credentials' },
  ];

  for (const entry of entries) {
    for (const { pattern, name } of secretPatterns) {
      if (pattern.test(entry)) {
        result.secrets.push({ file: entry, type: name });
        break;
      }
    }
  }
}

module.exports = { detectProject };
