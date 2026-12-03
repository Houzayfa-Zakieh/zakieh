import { toPascal } from './names';
import { readmeCredit } from './branding';
import { routeOf } from './plan';
import type { PageSpec, PackageManager, ProjectConfig } from './types';

const ARCH_TEXT = {
  tba: 'Files are grouped by **type** (components, hooks, services, ...). Simple and quick to start with.',
  fba: 'Each page is a **feature** with its own folder holding everything it needs. Other features import it only through its `index`.',
  hybrid: 'Pages live in **feature** folders, and anything shared between pages lives in `shared/`, grouped by type.',
} as const;

const FRAMEWORK_TEXT = { next: 'Next.js (App Router)', react: 'React (Vite)' } as const;

export function projectReadme(opts: {
  name: string;
  cfg: ProjectConfig;
  pages: PageSpec[];
  tree: string;
  pm: PackageManager;
  credit: boolean;
}): string {
  const { name, cfg, pages, tree, pm, credit } = opts;
  const run = pm === 'npm' ? 'npm run' : pm;
  const lines = [
    `# ${name}`,
    ``,
    `Created with [Zakieh](https://zakieh.dev): ${FRAMEWORK_TEXT[cfg.framework]}, ${cfg.language === 'ts' ? 'TypeScript' : 'JavaScript'}, **${cfg.architecture.toUpperCase()}** architecture.`,
    ``,
    `## Getting started`,
    ``,
    '```bash',
    `${pm} install`,
    `${run} dev`,
    '```',
    ``,
    `## Architecture`,
    ``,
    ARCH_TEXT[cfg.architecture],
    ``,
    `## Project structure`,
    ``,
    '```text',
    tree,
    '```',
    ``,
    `## Pages`,
    ``,
    `| Route | Name |`,
    `| --- | --- |`,
    ...pages.map((p) => `| \`${routeOf(p)}\` | ${toPascal(p.name)} |`),
    ``,
    `## Adding pages and features`,
    ``,
    `The structure is recorded in \`zakieh.config.json\`. With the Zakieh CLI installed (\`npm install -g zakieh\`), run from the project root:`,
    ``,
    '```bash',
    `zakieh add page <name>`,
    `zakieh add feature <name>`,
    '```',
    ``,
  ];
  if (credit) lines.push(readmeCredit());
  return lines.join('\n');
}
