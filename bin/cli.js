#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { detectProject } = require('../lib/detector');
const { generateGitignore, findMissingEntries } = require('../lib/generator');
const { checkTrackedFiles } = require('../lib/checker');

// ─── Colors (no dependencies) ───────────────────────────────────────────────
const hasColor = process.stdout.isTTY && !process.env.NO_COLOR;
const c = {
  reset: hasColor ? '\x1b[0m' : '',
  bold: hasColor ? '\x1b[1m' : '',
  dim: hasColor ? '\x1b[2m' : '',
  red: hasColor ? '\x1b[31m' : '',
  green: hasColor ? '\x1b[32m' : '',
  yellow: hasColor ? '\x1b[33m' : '',
  blue: hasColor ? '\x1b[34m' : '',
  magenta: hasColor ? '\x1b[35m' : '',
  cyan: hasColor ? '\x1b[36m' : '',
  white: hasColor ? '\x1b[37m' : '',
};

// ─── CLI Args ───────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const flags = new Set(args.filter(a => a.startsWith('-')));
const positional = args.filter(a => !a.startsWith('-'));

const dir = positional[0] ? path.resolve(positional[0]) : process.cwd();
const showHelp = flags.has('--help') || flags.has('-h');
const showVersion = flags.has('--version') || flags.has('-v');
const appendMode = flags.has('--append') || flags.has('-a');
const checkMode = flags.has('--check') || flags.has('-c');
const dryRun = flags.has('--dry-run') || flags.has('-n');
const force = flags.has('--force') || flags.has('-f');
const quiet = flags.has('--quiet') || flags.has('-q');

// ─── Help / Version ─────────────────────────────────────────────────────────
if (showVersion) {
  const pkg = require('../package.json');
  console.log(pkg.version);
  process.exit(0);
}

if (showHelp) {
  console.log(`
${c.bold}gitignore-ai${c.reset} — Generate smart .gitignore files by analyzing your project

${c.bold}USAGE${c.reset}
  ${c.cyan}npx gitignore-ai${c.reset}              Scan project, generate .gitignore
  ${c.cyan}npx gitignore-ai --append${c.reset}      Add missing entries to existing .gitignore
  ${c.cyan}npx gitignore-ai --check${c.reset}       Show tracked files that should be ignored
  ${c.cyan}npx gitignore-ai [dir]${c.reset}         Scan a specific directory

${c.bold}OPTIONS${c.reset}
  ${c.yellow}-a, --append${c.reset}     Append missing entries to existing .gitignore
  ${c.yellow}-c, --check${c.reset}      Check for tracked files that should be ignored
  ${c.yellow}-n, --dry-run${c.reset}    Preview output without writing files
  ${c.yellow}-f, --force${c.reset}      Overwrite existing .gitignore without asking
  ${c.yellow}-q, --quiet${c.reset}      Minimal output
  ${c.yellow}-v, --version${c.reset}    Show version
  ${c.yellow}-h, --help${c.reset}       Show this help

${c.bold}EXAMPLES${c.reset}
  ${c.dim}# Generate .gitignore for current project${c.reset}
  npx gitignore-ai

  ${c.dim}# Preview what would be generated${c.reset}
  npx gitignore-ai --dry-run

  ${c.dim}# Add missing entries to existing .gitignore${c.reset}
  npx gitignore-ai --append

  ${c.dim}# Check for files that shouldn't be tracked${c.reset}
  npx gitignore-ai --check

  ${c.dim}# Generate for a specific project directory${c.reset}
  npx gitignore-ai ~/projects/my-app
`);
  process.exit(0);
}

// ─── Main ───────────────────────────────────────────────────────────────────
function main() {
  if (!fs.existsSync(dir)) {
    console.error(`${c.red}Error:${c.reset} Directory not found: ${dir}`);
    process.exit(1);
  }

  // ─── Check Mode ─────────────────────────────────────────────────────────
  if (checkMode) {
    runCheck();
    return;
  }

  // ─── Detect ─────────────────────────────────────────────────────────────
  if (!quiet) {
    console.log(`\n${c.bold}🔍 Scanning project...${c.reset} ${c.dim}${dir}${c.reset}\n`);
  }

  const detection = detectProject(dir);

  if (!quiet) {
    printDetection(detection);
  }

  // Generate
  const content = generateGitignore(detection);

  // ─── Append Mode ────────────────────────────────────────────────────────
  if (appendMode) {
    runAppend(content);
    return;
  }

  // ─── Generate Mode ──────────────────────────────────────────────────────
  runGenerate(content);
}

function printDetection(det) {
  const items = [];
  if (det.languages.length) items.push(`${c.green}Languages:${c.reset} ${det.languages.join(', ')}`);
  if (det.frameworks.length) items.push(`${c.magenta}Frameworks:${c.reset} ${det.frameworks.join(', ')}`);
  if (det.ides.length) items.push(`${c.blue}IDEs:${c.reset} ${det.ides.join(', ')}`);
  if (det.os.length) items.push(`${c.cyan}OS:${c.reset} ${det.os.join(', ')}`);
  if (det.tools.length) items.push(`${c.yellow}Tools:${c.reset} ${det.tools.join(', ')}`);
  if (det.buildDirs.length) items.push(`${c.dim}Build dirs:${c.reset} ${det.buildDirs.join(', ')}`);

  for (const item of items) {
    console.log(`  ${item}`);
  }

  // Warn about secrets
  if (det.secrets.length > 0) {
    console.log(`\n  ${c.red}${c.bold}⚠ Potential secrets found:${c.reset}`);
    for (const s of det.secrets) {
      console.log(`    ${c.red}•${c.reset} ${s.file} ${c.dim}(${s.type})${c.reset}`);
    }
  }

  console.log('');
}

function runCheck() {
  if (!quiet) {
    console.log(`\n${c.bold}🔍 Checking tracked files...${c.reset}\n`);
  }

  const result = checkTrackedFiles(dir);

  if (result.error) {
    console.error(`${c.red}Error:${c.reset} ${result.error}`);
    process.exit(1);
  }

  if (result.files.length === 0) {
    console.log(`  ${c.green}✓${c.reset} No tracked files that should be ignored.\n`);
    return;
  }

  console.log(`  ${c.yellow}Found ${result.files.length} file(s) that should probably be ignored:${c.reset}\n`);

  // Group by reason
  const groups = {};
  for (const { file, reason } of result.files) {
    if (!groups[reason]) groups[reason] = [];
    groups[reason].push(file);
  }

  for (const [reason, files] of Object.entries(groups)) {
    console.log(`  ${c.yellow}${reason}:${c.reset}`);
    for (const f of files.slice(0, 20)) {
      console.log(`    ${c.dim}•${c.reset} ${f}`);
    }
    if (files.length > 20) {
      console.log(`    ${c.dim}... and ${files.length - 20} more${c.reset}`);
    }
  }

  console.log(`\n  ${c.dim}Tip: Run \`git rm --cached <file>\` to untrack these files.${c.reset}\n`);
}

function runAppend(content) {
  const gitignorePath = path.join(dir, '.gitignore');

  if (!fs.existsSync(gitignorePath)) {
    console.log(`  ${c.yellow}No existing .gitignore found. Creating one instead.${c.reset}\n`);
    writeGitignore(gitignorePath, content);
    return;
  }

  const existing = fs.readFileSync(gitignorePath, 'utf8');
  const missing = findMissingEntries(existing, content);

  if (missing.length === 0) {
    console.log(`  ${c.green}✓${c.reset} Your .gitignore is already comprehensive! Nothing to add.\n`);
    return;
  }

  console.log(`  ${c.cyan}Found ${missing.length} missing entries:${c.reset}\n`);

  for (const entry of missing.slice(0, 30)) {
    console.log(`    ${c.green}+${c.reset} ${entry}`);
  }
  if (missing.length > 30) {
    console.log(`    ${c.dim}... and ${missing.length - 30} more${c.reset}`);
  }

  if (dryRun) {
    console.log(`\n  ${c.dim}(dry run — no files modified)${c.reset}\n`);
    return;
  }

  const appendContent = '\n\n# Added by gitignore-ai\n' + missing.join('\n') + '\n';
  fs.appendFileSync(gitignorePath, appendContent);
  console.log(`\n  ${c.green}✓${c.reset} Appended ${missing.length} entries to .gitignore\n`);
}

function runGenerate(content) {
  const gitignorePath = path.join(dir, '.gitignore');

  if (dryRun) {
    console.log(content);
    console.log(`${c.dim}(dry run — no files modified)${c.reset}`);
    return;
  }

  // Check if .gitignore exists
  if (fs.existsSync(gitignorePath) && !force) {
    const existing = fs.readFileSync(gitignorePath, 'utf8');
    const missing = findMissingEntries(existing, content);

    if (missing.length === 0) {
      console.log(`  ${c.green}✓${c.reset} .gitignore already exists and looks comprehensive!\n`);
      console.log(`  ${c.dim}Use --force to overwrite, or --append to add entries.${c.reset}\n`);
      return;
    }

    console.log(`  ${c.yellow}⚠${c.reset} .gitignore already exists with ${missing.length} missing entries.`);
    console.log(`  ${c.dim}Use --force to overwrite, or --append to add missing entries.${c.reset}\n`);
    return;
  }

  writeGitignore(gitignorePath, content);
}

function writeGitignore(filepath, content) {
  fs.writeFileSync(filepath, content);
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#')).length;
  console.log(`  ${c.green}✓${c.reset} Generated .gitignore with ${c.bold}${lines}${c.reset} rules\n`);
}

// ─── Run ────────────────────────────────────────────────────────────────────
try {
  main();
} catch (err) {
  console.error(`${c.red}Error:${c.reset} ${err.message}`);
  process.exit(1);
}
