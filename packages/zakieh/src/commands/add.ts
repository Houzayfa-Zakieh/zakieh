import { readFile } from 'node:fs/promises';
import path from 'node:path';
import * as p from '@clack/prompts';
import pc from 'picocolors';
import { UserError } from '../errors';
import { exists, findProjectRoot, readConfig, writeFiles } from '../fsx';
import { toKebab, validateName } from '../names';
import { planFeature, planPage, reactRegistration, routerFile } from '../plan';
import { registerRoute } from '../router';
import type { FileOp, PageSpec } from '../types';

export interface AddPageOptions {
  dynamic?: boolean;
  layout?: boolean;
  dryRun?: boolean;
}

export interface AddFeatureOptions {
  dryRun?: boolean;
}

function checkName(raw: string, kind: 'page' | 'feature'): string {
  const name = toKebab(raw);
  const problem = validateName(name, kind);
  if (problem) throw new UserError(problem);
  return name;
}

async function assertNoConflicts(root: string, files: FileOp[]): Promise<void> {
  const clashes: string[] = [];
  for (const f of files) {
    if (f.path.endsWith('/.gitkeep')) continue;
    if (await exists(path.join(root, ...f.path.split('/')))) clashes.push(f.path);
  }
  if (clashes.length > 0) {
    throw new UserError(`These files already exist, so nothing was changed:\n${clashes.map((c) => `  ${c}`).join('\n')}`);
  }
}

function report(created: FileOp[], updated: string[], dryRun: boolean): void {
  const list = [
    ...created.filter((f) => !f.path.endsWith('/.gitkeep')).map((f) => `${pc.green('+')} ${f.path}`),
    ...updated.map((f) => `${pc.yellow('~')} ${f}`),
  ];
  p.note(list.join('\n'), dryRun ? 'Files that would be created (dry run)' : 'Files');
}

export async function addPageCommand(rawName: string, opts: AddPageOptions): Promise<void> {
  const name = checkName(rawName, 'page');
  if (name === 'home' && (opts.dynamic || opts.layout)) throw new UserError('The "home" page cannot be dynamic or have its own layout.');
  const root = await findProjectRoot(process.cwd());
  const cfg = await readConfig(root);
  const page: PageSpec = { name, dynamic: Boolean(opts.dynamic), layout: Boolean(opts.layout) };

  const files = planPage(cfg, page);
  await assertNoConflicts(root, files);

  const updates: FileOp[] = [];
  if (cfg.framework === 'react') {
    const routerPath = routerFile(cfg);
    const routerFull = path.join(root, ...routerPath.split('/'));
    if (!(await exists(routerFull))) throw new UserError(`The router file ${routerPath} was not found.`);
    const reg = reactRegistration(cfg, page);
    updates.push({ path: routerPath, content: registerRoute(await readFile(routerFull, 'utf8'), reg.imports, reg.routeLines) });
  }

  p.intro(pc.bold(`Add page "${name}"`));
  report(files, updates.map((u) => u.path), Boolean(opts.dryRun));
  if (opts.dryRun) return;
  await writeFiles(root, [...files, ...updates]);
  p.outro(`Page "${name}" added.`);
}

export async function addFeatureCommand(rawName: string, opts: AddFeatureOptions): Promise<void> {
  const name = checkName(rawName, 'feature');
  const root = await findProjectRoot(process.cwd());
  const cfg = await readConfig(root);

  const files = planFeature(cfg, name);
  await assertNoConflicts(root, files);

  p.intro(pc.bold(`Add feature "${name}"`));
  report(files, [], Boolean(opts.dryRun));
  if (opts.dryRun) return;
  await writeFiles(root, files);
  p.outro(`Feature "${name}" added.`);
}
