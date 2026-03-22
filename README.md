# gitignore-ai

> Generate smart `.gitignore` files by analyzing your actual project. Detects frameworks, IDEs, OS files, build artifacts, and secrets.

Smarter than gitignore.io — it reads your project structure and dependencies to generate a comprehensive `.gitignore` tailored to what you're actually using.

## Quick Start

```bash
# Generate a .gitignore for your project
npx gitignore-ai

# Preview without writing
npx gitignore-ai --dry-run

# Add missing entries to existing .gitignore
npx gitignore-ai --append

# Check for tracked files that should be ignored
npx gitignore-ai --check
```

**Zero dependencies. Works instantly with npx.**

## What It Detects

### Languages
Node.js, TypeScript, Python, Go, Rust, Java/Kotlin, Ruby, PHP, Swift, C/C++, .NET, Dart, Elixir

### Frameworks
Next.js, Nuxt, Vite, Angular, SvelteKit, Gatsby, Remix, Astro, Django, Flask, Rails, Laravel, Spring Boot, Expo, Turborepo, Nx

### IDEs & Editors
VS Code, JetBrains (IntelliJ, WebStorm, etc.), Vim/Neovim, Emacs, Sublime Text, Xcode, Fleet

### OS Files
macOS (.DS_Store, ._*), Windows (Thumbs.db, Desktop.ini), Linux (~, .Trash-*)

### Tools & CI/CD
Docker, Terraform, GitHub Actions, Vercel, Netlify, AWS, Yarn, pnpm, Bun, ESLint, Prettier, Husky, Storybook, Jupyter, Vagrant

### Secrets & Sensitive Files
`.env` files, PEM/key files, SSH keys, credentials, service account keys, `.npmrc` tokens

## How It Works

1. **Scans** your project directory for config files, lock files, and file extensions
2. **Reads** `package.json` (if present) for dependencies, scripts, and build output directories
3. **Detects** your tech stack — languages, frameworks, build tools, IDEs
4. **Generates** a comprehensive `.gitignore` with categorized, well-commented rules
5. **Warns** about any committed secrets or sensitive files it finds

## Commands

### Generate (default)

```bash
npx gitignore-ai
```

Scans your project and writes a `.gitignore` file. If one already exists, it tells you about missing entries and suggests using `--append` or `--force`.

### Append

```bash
npx gitignore-ai --append
```

Reads your existing `.gitignore` and adds only the missing entries. Non-destructive — your custom rules are preserved.

### Check

```bash
npx gitignore-ai --check
```

Scans your git history for tracked files that should be ignored. Shows them grouped by reason with instructions on how to untrack them.

## Options

| Flag | Short | Description |
|------|-------|-------------|
| `--append` | `-a` | Append missing entries to existing `.gitignore` |
| `--check` | `-c` | Check for tracked files that should be ignored |
| `--dry-run` | `-n` | Preview output without writing files |
| `--force` | `-f` | Overwrite existing `.gitignore` without asking |
| `--quiet` | `-q` | Minimal output |
| `--version` | `-v` | Show version |
| `--help` | `-h` | Show help |

## Example Output

Running on a Next.js + TypeScript project:

```
🔍 Scanning project... /home/user/my-app

  Languages: Node.js, TypeScript
  Frameworks: Next.js
  IDEs: VS Code, JetBrains
  OS: macOS, Windows, Linux
  Tools: Yarn, ESLint, Prettier

  ✓ Generated .gitignore with 87 rules
```

## Why Not gitignore.io?

| Feature | gitignore.io | gitignore-ai |
|---------|-------------|--------------|
| Reads your project | ❌ You pick templates manually | ✅ Auto-detects everything |
| Framework-aware | ❌ Generic language templates | ✅ Detects Next.js, Django, Rails, etc. |
| Finds secrets | ❌ No | ✅ Warns about committed secrets |
| Checks tracked files | ❌ No | ✅ `--check` finds files to untrack |
| Append mode | ❌ No | ✅ Non-destructive updates |
| Build dir detection | ❌ No | ✅ Reads package.json scripts |
| Works offline | ❌ Needs internet | ✅ Fully local |

## Install Globally (Optional)

```bash
npm install -g gitignore-ai
gitignore-ai
```

## License

MIT © [Zachary Lyons](https://github.com/zacharylyonstx)
