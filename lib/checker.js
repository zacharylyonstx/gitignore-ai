'use strict';

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * Checks for tracked files that should be ignored.
 * Returns an array of { file, reason } objects.
 */
function checkTrackedFiles(dir) {
  const results = [];

  // Check if git repo
  try {
    execSync('git rev-parse --is-inside-work-tree', { cwd: dir, stdio: 'pipe' });
  } catch {
    return { error: 'Not a git repository. Run `git init` first.' };
  }

  // Get all tracked files
  let tracked;
  try {
    tracked = execSync('git ls-files', { cwd: dir, encoding: 'utf8' })
      .split('\n')
      .filter(Boolean);
  } catch {
    return { error: 'Failed to list tracked files.' };
  }

  if (tracked.length === 0) {
    return { files: [], message: 'No tracked files found.' };
  }

  // Read current .gitignore if exists
  const gitignorePath = path.join(dir, '.gitignore');
  let ignorePatterns = [];
  if (fs.existsSync(gitignorePath)) {
    ignorePatterns = fs.readFileSync(gitignorePath, 'utf8')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#') && !l.startsWith('!'));
  }

  // Patterns that should always be ignored
  const shouldIgnore = [
    { test: f => f === '.env' || /^\.env\.[^e]/.test(f), reason: 'Environment file (may contain secrets)' },
    { test: f => /\.pem$/.test(f), reason: 'PEM certificate/key' },
    { test: f => /\.key$/.test(f) && !f.includes('package'), reason: 'Private key file' },
    { test: f => /\.p12$/.test(f), reason: 'PKCS12 certificate' },
    { test: f => /\.pfx$/.test(f), reason: 'PFX certificate' },
    { test: f => /^id_rsa/.test(path.basename(f)), reason: 'SSH private key' },
    { test: f => /^id_ed25519$/.test(path.basename(f)), reason: 'SSH private key' },
    { test: f => f === '.htpasswd' || f.endsWith('/.htpasswd'), reason: 'Password file' },
    { test: f => f.includes('node_modules/'), reason: 'Node.js dependencies (should never be committed)' },
    { test: f => f.includes('__pycache__/'), reason: 'Python cache' },
    { test: f => /\.pyc$/.test(f), reason: 'Python compiled file' },
    { test: f => f === '.DS_Store' || f.includes('/.DS_Store'), reason: 'macOS metadata' },
    { test: f => f === 'Thumbs.db' || f.includes('/Thumbs.db'), reason: 'Windows thumbnail cache' },
    { test: f => f.includes('.idea/'), reason: 'JetBrains IDE config' },
    { test: f => /\.log$/.test(f) && !f.includes('CHANGELOG'), reason: 'Log file' },
    { test: f => /^dist\//.test(f), reason: 'Build output' },
    { test: f => /^build\//.test(f) && !f.includes('gradle'), reason: 'Build output' },
    { test: f => /^target\//.test(f), reason: 'Build output (Java/Rust)' },
    { test: f => f.includes('.next/'), reason: 'Next.js build cache' },
    { test: f => /^\.nuxt\//.test(f), reason: 'Nuxt build cache' },
    { test: f => f.includes('coverage/'), reason: 'Test coverage output' },
    { test: f => f === '.npmrc', reason: 'npm config (may contain auth tokens)' },
    { test: f => /secrets?\.(json|ya?ml|toml)$/i.test(path.basename(f)), reason: 'Secrets file' },
    { test: f => /credentials\.json$/.test(path.basename(f)), reason: 'Credentials file' },
    { test: f => /service[_-]?account.*\.json$/i.test(path.basename(f)), reason: 'Service account key' },
    { test: f => f.includes('.terraform/'), reason: 'Terraform state' },
    { test: f => /\.tfstate/.test(f), reason: 'Terraform state file' },
    { test: f => /\.exe$/.test(f), reason: 'Compiled binary' },
    { test: f => /\.dll$/.test(f), reason: 'Compiled library' },
    { test: f => /\.so$/.test(f) && !f.includes('reason'), reason: 'Shared library' },
    { test: f => /\.dylib$/.test(f), reason: 'macOS shared library' },
    { test: f => /\.class$/.test(f), reason: 'Java compiled class' },
    { test: f => /\.o$/.test(f), reason: 'Compiled object file' },
    { test: f => f.includes('.vscode/') && !['settings.json', 'tasks.json', 'launch.json', 'extensions.json'].some(s => f.endsWith(s)), reason: 'VS Code user-specific config' },
    { test: f => f.includes('vendor/') && !f.includes('go'), reason: 'Vendored dependencies' },
    { test: f => f === 'db.sqlite3' || f === 'db.sqlite3-journal', reason: 'SQLite database' },
    { test: f => /\.swp$/.test(f) || /\.swo$/.test(f), reason: 'Vim swap file' },
  ];

  for (const file of tracked) {
    for (const { test, reason } of shouldIgnore) {
      if (test(file)) {
        results.push({ file, reason });
        break;
      }
    }
  }

  return { files: results };
}

module.exports = { checkTrackedFiles };
