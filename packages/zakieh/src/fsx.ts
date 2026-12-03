import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CONFIG_FILE } from './constants';
import { UserError } from './errors';
import type { FileOp, ProjectConfig } from './types';

export async function exists(p: string): Promise<boolean> {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

export async function writeFiles(root: string, files: FileOp[]): Promise<void> {
  for (const file of files) {
    const target = path.join(root, ...file.path.split('/'));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, file.content, 'utf8');
  }
}

/** Walks up from `start` until a folder containing zakieh.config.json is found. */
export async function findProjectRoot(start: string): Promise<string> {
  let dir = path.resolve(start);
  for (;;) {
    if (await exists(path.join(dir, CONFIG_FILE))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new UserError(
        `No ${CONFIG_FILE} found in this folder or any parent folder. ` +
          `Run this command inside a project created with "zakieh create".`,
      );
    }
    dir = parent;
  }
}

export async function readConfig(root: string): Promise<ProjectConfig> {
  const raw = await readFile(path.join(root, CONFIG_FILE), 'utf8');
  let data: Partial<ProjectConfig>;
  try {
    data = JSON.parse(raw) as Partial<ProjectConfig>;
  } catch {
    throw new UserError(`${CONFIG_FILE} is not valid JSON.`);
  }
  const ok =
    (data.framework === 'next' || data.framework === 'react') &&
    (data.language === 'ts' || data.language === 'js') &&
    (data.architecture === 'tba' || data.architecture === 'fba' || data.architecture === 'hybrid');
  if (!ok) throw new UserError(`${CONFIG_FILE} is missing or has invalid "framework", "language" or "architecture".`);
  return { framework: data.framework!, language: data.language!, architecture: data.architecture!, srcDir: 'src', alias: '@/' };
}

export function configFile(cfg: ProjectConfig): FileOp {
  return { path: CONFIG_FILE, content: `${JSON.stringify(cfg, null, 2)}\n` };
}
