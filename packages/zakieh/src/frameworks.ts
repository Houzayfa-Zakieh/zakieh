import { readFile, rm, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { execa } from 'execa';
import { applyEdits, modify } from 'jsonc-parser';
import { ADD_SELF_AS_DEV_DEPENDENCY, REACT_ROUTER_VERSION } from './constants';
import { UserError } from './errors';
import { exists } from './fsx';
import type { PackageManager, ProjectConfig } from './types';

/** Command used to run a package's binary without installing it. */
function runner(pm: PackageManager): string[] {
  switch (pm) {
    case 'pnpm':
      return ['pnpm', 'dlx'];
    case 'yarn':
      return ['yarn', 'dlx'];
    case 'bun':
      return ['bunx'];
    default:
      return ['npx', '--yes'];
  }
}

export async function run(cmd: string, args: string[], cwd: string, inherit = false): Promise<void> {
  try {
    await execa(cmd, args, { cwd, stdio: inherit ? 'inherit' : 'pipe' });
  } catch (error) {
    const e = error as { shortMessage?: string; stderr?: string; stdout?: string };
    const detail = (e.stderr || e.stdout || '').split('\n').slice(-12).join('\n').trim();
    throw new UserError(`Command failed: ${cmd} ${args.join(' ')}\n${e.shortMessage ?? ''}${detail ? `\n${detail}` : ''}`);
  }
}

/** Creates the base project with the official tool (create-next-app or create-vite). */
export async function scaffoldBase(parentDir: string, name: string, cfg: ProjectConfig, pm: PackageManager): Promise<void> {
  const [cmd, ...pre] = runner(pm) as [string, ...string[]];
  if (cfg.framework === 'next') {
    await run(
      cmd,
      [
        ...pre,
        'create-next-app@latest',
        name,
        cfg.language === 'ts' ? '--ts' : '--js',
        '--no-tailwind',
        '--eslint',
        '--app',
        '--src-dir',
        '--import-alias',
        '@/*',
        `--use-${pm}`,
        '--skip-install',
        '--disable-git',
        '--yes',
      ],
      parentDir,
    );
  } else {
    await run(
      cmd,
      [...pre, 'create-vite@latest', name, '--template', cfg.language === 'ts' ? 'react-ts' : 'react', '--no-interactive'],
      parentDir,
    );
  }
}

async function removeIfExists(p: string): Promise<void> {
  await rm(p, { recursive: true, force: true });
}

/**
 * Removes the starter files of the base project that Zakieh replaces.
 * For React this returns the content of the starter global stylesheet so it can be kept.
 */
export async function cleanBase(root: string, cfg: ProjectConfig): Promise<{ indexCss?: string }> {
  if (cfg.framework === 'next') {
    for (const f of ['page.tsx', 'page.ts', 'page.js', 'page.jsx', 'page.module.css']) {
      await removeIfExists(path.join(root, 'src', 'app', f));
    }
    return {};
  }

  let indexCss: string | undefined;
  const css = path.join(root, 'src', 'index.css');
  if (await exists(css)) indexCss = await readFile(css, 'utf8');
  await removeIfExists(css);
  for (const f of ['App.css', 'App.tsx', 'App.jsx']) await removeIfExists(path.join(root, 'src', f));
  const assets = path.join(root, 'src', 'assets');
  if (await exists(assets)) {
    for (const entry of await readdir(assets)) await removeIfExists(path.join(assets, entry));
    if (cfg.architecture !== 'tba') await removeIfExists(assets);
  }
  return { indexCss };
}

async function readJson(file: string): Promise<Record<string, unknown>> {
  return JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>;
}

const sortKeys = (obj: Record<string, string>) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));

/** Adds dependencies (React Router) and, when enabled, the zakieh devDependency. Returns warnings. */
export async function patchProject(root: string, cfg: ProjectConfig, selfVersion: string): Promise<string[]> {
  const warnings: string[] = [];
  const pkgPath = path.join(root, 'package.json');
  const pkg = await readJson(pkgPath);

  if (cfg.framework === 'react') {
    const deps = { ...((pkg.dependencies as Record<string, string>) ?? {}), 'react-router-dom': REACT_ROUTER_VERSION };
    pkg.dependencies = sortKeys(deps);
  }
  if (ADD_SELF_AS_DEV_DEPENDENCY) {
    const dev = { ...((pkg.devDependencies as Record<string, string>) ?? {}), zakieh: `^${selfVersion}` };
    pkg.devDependencies = sortKeys(dev);
  }
  await writeFile(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

  if (cfg.framework === 'react') warnings.push(...(await patchViteAlias(root, cfg)));
  return warnings;
}

/** Makes the `@/` alias work in Vite (bundler) and in the editor (tsconfig / jsconfig). */
async function patchViteAlias(root: string, cfg: ProjectConfig): Promise<string[]> {
  const warnings: string[] = [];
  const viteFile = path.join(root, cfg.language === 'ts' ? 'vite.config.ts' : 'vite.config.js');
  let vite = await readFile(viteFile, 'utf8');
  const anchor = 'plugins: [react()],';
  if (vite.includes(anchor)) {
    vite = vite.replace(
      anchor,
      `${anchor}\n  resolve: {\n    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },\n  },`,
    );
    vite = `import { fileURLToPath, URL } from 'node:url'\n${vite}`;
    await writeFile(viteFile, vite, 'utf8');
  } else {
    warnings.push(`Could not add the "@/" alias to ${path.basename(viteFile)}. Add resolve.alias manually.`);
  }

  if (cfg.language === 'ts') {
    const tsconfig = path.join(root, 'tsconfig.app.json');
    const text = await readFile(tsconfig, 'utf8');
    const edits = modify(text, ['compilerOptions', 'paths'], { '@/*': ['./src/*'] }, { formattingOptions: { insertSpaces: true, tabSize: 2 } });
    await writeFile(tsconfig, applyEdits(text, edits), 'utf8');
  } else {
    const jsconfig = { compilerOptions: { baseUrl: '.', paths: { '@/*': ['src/*'] } }, include: ['src'] };
    await writeFile(path.join(root, 'jsconfig.json'), `${JSON.stringify(jsconfig, null, 2)}\n`, 'utf8');
  }
  return warnings;
}
