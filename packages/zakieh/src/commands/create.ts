import path from 'node:path';
import { readdir } from 'node:fs/promises';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import { ARCHITECTURE_LABELS } from '../constants';
import { banner, closingLine } from '../branding';
import { UserError } from '../errors';
import { cleanBase, patchProject, run, scaffoldBase } from '../frameworks';
import { configFile, exists, writeFiles } from '../fsx';
import { normalizePageNames, parseList, toKebab, validatePageCount, validateProjectName } from '../names';
import { planProject } from '../plan';
import { projectReadme } from '../readme';
import { renderTree } from '../tree';
import type { Architecture, FileOp, Framework, Language, PackageManager, PageSpec, ProjectConfig } from '../types';

export interface CreateOptions {
  framework?: string;
  lang?: string;
  arch?: string;
  pages?: string;
  dynamic?: string;
  layout?: string;
  yes?: boolean;
  install: boolean;
  git: boolean;
  credit: boolean;
  pm?: string;
  dryRun?: boolean;
}

interface Answers {
  name: string;
  cfg: ProjectConfig;
  pages: PageSpec[];
  addedHome: boolean;
}

function detectPackageManager(): PackageManager {
  const agent = process.env.npm_config_user_agent ?? '';
  if (agent.startsWith('pnpm')) return 'pnpm';
  if (agent.startsWith('yarn')) return 'yarn';
  if (agent.startsWith('bun')) return 'bun';
  return 'npm';
}

function pickOne<T extends string>(value: string | undefined, allowed: readonly T[], flag: string): T | undefined {
  if (value === undefined) return undefined;
  const v = value.toLowerCase() as T;
  if (!allowed.includes(v)) throw new UserError(`Invalid value "${value}" for ${flag}. Use one of: ${allowed.join(', ')}.`);
  return v;
}

function cancelled(value: unknown): void {
  if (p.isCancel(value)) {
    p.cancel('Cancelled. Nothing was created.');
    process.exit(0);
  }
}

function pageNamesFromFlag(value: string | undefined, known: string[], flag: string): string[] {
  if (!value) return [];
  const names = parseList(value).map(toKebab);
  for (const n of names) {
    if (!known.includes(n)) throw new UserError(`${flag}: "${n}" is not one of the pages (${known.join(', ')}).`);
    if (n === 'home') throw new UserError(`${flag}: the "home" page cannot be dynamic or have its own layout.`);
  }
  return names;
}

async function gather(nameArg: string | undefined, opts: CreateOptions, interactive: boolean): Promise<Answers> {
  // name
  let rawName: string;
  if (nameArg) {
    rawName = nameArg;
  } else {
    if (!interactive) throw new UserError('Please provide a project name, for example: zakieh create my-app --yes');
    const v = await p.text({ message: 'Project name', placeholder: 'my-app', defaultValue: 'my-app', validate: (x) => validateProjectName(x || 'my-app') });
    cancelled(v);
    rawName = String(v);
  }
  const nameError = validateProjectName(rawName);
  if (nameError) throw new UserError(`Invalid project name "${rawName}". ${nameError}`);
  const name = toKebab(rawName);

  // framework / language / architecture
  let framework = pickOne<Framework>(opts.framework, ['next', 'react'], '--framework');
  if (!framework) {
    if (interactive) {
      const v = await p.select({
        message: 'Which framework?',
        options: [
          { value: 'next', label: 'Next.js', hint: 'App Router' },
          { value: 'react', label: 'React', hint: 'Vite + React Router' },
        ],
      });
      cancelled(v);
      framework = v as Framework;
    } else framework = 'next';
  }

  let language = pickOne<Language>(opts.lang, ['ts', 'js'], '--lang');
  if (!language) {
    if (interactive) {
      const v = await p.select({
        message: 'Which language?',
        options: [
          { value: 'ts', label: 'TypeScript' },
          { value: 'js', label: 'JavaScript' },
        ],
      });
      cancelled(v);
      language = v as Language;
    } else language = 'ts';
  }

  let architecture = pickOne<Architecture>(opts.arch, ['tba', 'fba', 'hybrid'], '--arch');
  if (!architecture) {
    if (interactive) {
      const v = await p.select({
        message: 'Which architecture?',
        options: (Object.keys(ARCHITECTURE_LABELS) as Architecture[]).map((k) => ({ value: k, label: ARCHITECTURE_LABELS[k] })),
        initialValue: 'hybrid' as Architecture,
      });
      cancelled(v);
      architecture = v as Architecture;
    } else architecture = 'hybrid';
  }

  // pages
  let pageNames: string[];
  if (opts.pages) {
    pageNames = normalizePageNames(parseList(opts.pages));
  } else if (interactive) {
    const countValue = await p.text({
      message: 'How many pages does the site have?',
      initialValue: '3',
      validate: (x) => validatePageCount(Number(x)),
    });
    cancelled(countValue);
    const count = Number(countValue);
    const names = await p.text({
      message: `Names of the ${count} page${count === 1 ? '' : 's'}, separated by commas`,
      placeholder: 'home, about, contact',
      validate: (x) => {
        try {
          const list = normalizePageNames(parseList(x ?? ''));
          if (list.length !== count) return `You entered ${list.length} name${list.length === 1 ? '' : 's'}, but you said ${count}.`;
        } catch (e) {
          return (e as Error).message;
        }
        return undefined;
      },
    });
    cancelled(names);
    pageNames = normalizePageNames(parseList(String(names)));
  } else {
    pageNames = ['home'];
  }

  let addedHome = false;
  if (!pageNames.includes('home')) {
    pageNames.unshift('home');
    addedHome = true;
  }

  // per-page options
  const candidates = pageNames.filter((n) => n !== 'home');
  let dynamic = pageNamesFromFlag(opts.dynamic, pageNames, '--dynamic');
  let layout = pageNamesFromFlag(opts.layout, pageNames, '--layout');
  if (interactive && candidates.length > 0) {
    if (opts.dynamic === undefined) {
      const v = await p.multiselect({
        message: 'Which pages are dynamic? They get a /name/[id] route. (space to select, enter to continue)',
        options: candidates.map((n) => ({ value: n, label: n })),
        required: false,
      });
      cancelled(v);
      dynamic = v as string[];
    }
    if (opts.layout === undefined) {
      const v = await p.multiselect({
        message: 'Which pages need their own layout? (space to select, enter to continue)',
        options: candidates.map((n) => ({ value: n, label: n })),
        required: false,
      });
      cancelled(v);
      layout = v as string[];
    }
  }

  const pages: PageSpec[] = pageNames.map((n) => ({ name: n, dynamic: dynamic.includes(n), layout: layout.includes(n) }));
  return { name, cfg: { framework, language, architecture, srcDir: 'src', alias: '@/' }, pages, addedHome };
}

export async function createCommand(nameArg: string | undefined, opts: CreateOptions, version: string): Promise<void> {
  const interactive = !opts.yes && Boolean(process.stdin.isTTY);
  console.log(banner());
  p.intro(pc.bold('Create a new project'));

  const pm = pickOne<PackageManager>(opts.pm, ['npm', 'pnpm', 'yarn', 'bun'], '--pm') ?? detectPackageManager();
  const { name, cfg, pages, addedHome } = await gather(nameArg, opts, interactive);

  const root = path.resolve(process.cwd(), name);
  if (await exists(root)) {
    const entries = await readdir(root).catch(() => [] as string[]);
    if (entries.length > 0) throw new UserError(`The folder "${name}" already exists and is not empty.`);
  }

  if (addedHome) p.log.info('Added a "home" page for the "/" route.');
  const previewFiles = planProject(cfg, pages);
  const treeOf = (files: FileOp[]) => renderTree(files.map((f) => f.path), name);
  p.note(treeOf(previewFiles), 'Structure that will be generated');
  p.log.message(pc.dim(`Base files (package.json, config files) come from ${cfg.framework === 'next' ? 'create-next-app' : 'create-vite'}.`));

  if (opts.dryRun) {
    p.outro('Dry run: no files were written.');
    return;
  }
  if (interactive) {
    const ok = await p.confirm({ message: 'Create the project?', initialValue: true });
    cancelled(ok);
    if (!ok) {
      p.cancel('Cancelled. Nothing was created.');
      return;
    }
  }

  const spin = p.spinner();
  spin.start(`Creating the base project with ${cfg.framework === 'next' ? 'create-next-app' : 'create-vite'}`);
  await scaffoldBase(process.cwd(), name, cfg, pm);
  spin.stop('Base project created');

  spin.start('Applying your architecture');
  const { indexCss } = await cleanBase(root, cfg);
  const files = planProject(cfg, pages, { indexCss });
  await writeFiles(root, files);
  await writeFiles(root, [
    configFile(cfg),
    { path: 'README.md', content: projectReadme({ name, cfg, pages, tree: treeOf(files), pm, credit: opts.credit }) },
  ]);
  const warnings = await patchProject(root, cfg, version);
  spin.stop('Structure generated');
  for (const w of warnings) p.log.warn(w);

  if (opts.git) {
    const inside = await run('git', ['rev-parse', '--is-inside-work-tree'], root).then(
      () => true,
      () => false,
    );
    if (!inside) {
      await run('git', ['init'], root).then(
        () => p.log.success('Initialized a git repository'),
        () => p.log.warn('Could not initialize git (is git installed?)'),
      );
    }
  }

  if (opts.install) {
    p.log.step(`Installing dependencies with ${pm}...`);
    await run(pm, ['install'], root, true);
  }

  const dev = pm === 'npm' ? 'npm run dev' : `${pm} dev`;
  p.note([`cd ${name}`, ...(opts.install ? [] : [`${pm} install`]), dev].join('\n'), 'Next steps');
  p.outro(closingLine());
}
