import { registerRoute, routerTemplate } from './router';
import { toCamel, toPascal, toTitle } from './names';
import type { FileOp, PageSpec, ProjectConfig } from './types';

// ---------- small helpers ----------

/** Extension for files that contain JSX. */
export function compExt(cfg: ProjectConfig): string {
  if (cfg.language === 'ts') return 'tsx';
  return cfg.framework === 'next' ? 'js' : 'jsx';
}

/** Extension for files without JSX. */
export function codeExt(cfg: ProjectConfig): string {
  return cfg.language === 'ts' ? 'ts' : 'js';
}

const indent = (text: string, spaces: number) =>
  text
    .split('\n')
    .map((l) => (l ? ' '.repeat(spaces) + l : l))
    .join('\n');

export function routeOf(page: PageSpec): string {
  if (page.name === 'home') return '/';
  return `/${page.name}${page.dynamic ? '/[id]' : ''}`;
}

// ---------- locations ----------

interface PageLocation {
  /** File with the page component (React) or the route file (Next). */
  pageFile: string;
  /** Next only: file that holds the page component when it is separate from the route file. */
  componentFile?: string;
  layoutFile?: string;
  /** Feature folder, for FBA and Hybrid. */
  featureDir?: string;
}

function locate(cfg: ProjectConfig, page: PageSpec): PageLocation {
  const n = page.name;
  const P = toPascal(n);
  const x = compExt(cfg);
  const arch = cfg.architecture;

  if (cfg.framework === 'react') {
    if (arch === 'tba') {
      return {
        pageFile: `src/pages/${P}Page.${x}`,
        layoutFile: page.layout ? `src/components/layout/${P}Layout.${x}` : undefined,
      };
    }
    if (arch === 'fba') {
      return {
        pageFile: `src/features/${n}/${P}Page.${x}`,
        layoutFile: page.layout ? `src/features/${n}/${P}Layout.${x}` : undefined,
        featureDir: `src/features/${n}`,
      };
    }
    return {
      pageFile: `src/pages/${P}Page.${x}`,
      layoutFile: page.layout ? `src/features/${n}/components/${P}Layout.${x}` : undefined,
      featureDir: `src/features/${n}`,
    };
  }

  // Next.js (App Router)
  const base = n === 'home' ? 'src/app' : `src/app/${n}`;
  const routeDir = page.dynamic ? `${base}/[id]` : base;
  const loc: PageLocation = {
    pageFile: `${routeDir}/page.${x}`,
    layoutFile: page.layout && n !== 'home' ? `src/app/${n}/layout.${x}` : undefined,
  };
  if (arch === 'fba') {
    loc.componentFile = `src/features/${n}/${P}Page.${x}`;
    loc.featureDir = `src/features/${n}`;
  }
  if (arch === 'hybrid') loc.featureDir = `src/features/${n}`;
  return loc;
}

// ---------- code templates ----------

function jsx(page: PageSpec, where: string, withId: boolean): string {
  const lines = [`<main>`, `  <h1>${toTitle(page.name)}</h1>`];
  if (withId) lines.push(`  <p>ID: {id}</p>`);
  lines.push(`  <p>Edit ${where} to change this page.</p>`, `</main>`);
  return lines.join('\n');
}

function reactPageComponent(cfg: ProjectConfig, page: PageSpec, where: string): string {
  const P = toPascal(page.name);
  const out: string[] = [];
  if (page.dynamic) out.push(`import { useParams } from 'react-router-dom'`, '');
  out.push(`export function ${P}Page() {`);
  if (page.dynamic) out.push(`  const { id } = useParams()`, '');
  out.push(`  return (`, indent(jsx(page, where, page.dynamic), 4), `  )`, `}`, '');
  return out.join('\n');
}

function reactLayoutComponent(page: PageSpec): string {
  const P = toPascal(page.name);
  return [
    `import { Outlet } from 'react-router-dom'`,
    ``,
    `export function ${P}Layout() {`,
    `  return (`,
    `    <section>`,
    `      <Outlet />`,
    `    </section>`,
    `  )`,
    `}`,
    ``,
  ].join('\n');
}

const paramsType = (cfg: ProjectConfig) =>
  cfg.language === 'ts' ? `{ params }: { params: Promise<{ id: string }> }` : `{ params }`;

/**
 * Next.js route file that contains the page markup itself (TBA and Hybrid).
 * Dynamic pages read `params` inside <Suspense>, which works with and without Cache Components.
 */
function nextInlineRoute(cfg: ProjectConfig, page: PageSpec, where: string): string {
  const P = toPascal(page.name);
  if (!page.dynamic) {
    return [`export default function ${P}Page() {`, `  return (`, indent(jsx(page, where, false), 4), `  )`, `}`, ''].join('\n');
  }
  return [
    `import { Suspense } from 'react'`,
    ``,
    `async function ${P}Content(${paramsType(cfg)}) {`,
    `  const { id } = await params`,
    ``,
    `  return (`,
    indent(jsx(page, where, true), 4),
    `  )`,
    `}`,
    ``,
    `export default function ${P}Page(${paramsType(cfg)}) {`,
    `  return (`,
    `    <Suspense fallback={null}>`,
    `      <${P}Content params={params} />`,
    `    </Suspense>`,
    `  )`,
    `}`,
    ``,
  ].join('\n');
}

/** Next.js page component that lives in a feature folder (FBA). */
function nextFeatureComponent(cfg: ProjectConfig, page: PageSpec, where: string): string {
  const P = toPascal(page.name);
  const args = page.dynamic ? (cfg.language === 'ts' ? `{ id }: { id: string }` : `{ id }`) : '';
  return [`export function ${P}Page(${args}) {`, `  return (`, indent(jsx(page, where, page.dynamic), 4), `  )`, `}`, ''].join('\n');
}

/** Thin Next.js route file that renders the feature's page (FBA). */
function nextThinRoute(cfg: ProjectConfig, page: PageSpec): string {
  const P = toPascal(page.name);
  const imp = `import { ${P}Page } from '@/features/${page.name}'`;
  if (!page.dynamic) {
    return [imp, ``, `export default function Page() {`, `  return <${P}Page />`, `}`, ''].join('\n');
  }
  return [
    `import { Suspense } from 'react'`,
    imp,
    ``,
    `async function Content(${paramsType(cfg)}) {`,
    `  const { id } = await params`,
    ``,
    `  return <${P}Page id={id} />`,
    `}`,
    ``,
    `export default function Page(${paramsType(cfg)}) {`,
    `  return (`,
    `    <Suspense fallback={null}>`,
    `      <Content params={params} />`,
    `    </Suspense>`,
    `  )`,
    `}`,
    ``,
  ].join('\n');
}

function nextLayout(cfg: ProjectConfig, page: PageSpec): string {
  const P = toPascal(page.name);
  const args = cfg.language === 'ts' ? `{ children }: { children: React.ReactNode }` : `{ children }`;
  return [`export default function ${P}Layout(${args}) {`, `  return <section>{children}</section>`, `}`, ''].join('\n');
}

// ---------- React routing ----------

export function routerFile(cfg: ProjectConfig): string {
  const x = compExt(cfg);
  return cfg.architecture === 'tba' ? `src/routes/index.${x}` : `src/app/router.${x}`;
}

export function reactRegistration(cfg: ProjectConfig, page: PageSpec): { imports: string[]; routeLines: string[] } {
  const n = page.name;
  const P = toPascal(n);
  const arch = cfg.architecture;
  const imports: string[] = [];

  if (arch === 'fba') {
    const names = page.layout ? `${P}Page, ${P}Layout` : `${P}Page`;
    imports.push(`import { ${names} } from '@/features/${n}'`);
  } else {
    imports.push(`import { ${P}Page } from '@/pages/${P}Page'`);
    if (page.layout) {
      imports.push(
        arch === 'tba'
          ? `import { ${P}Layout } from '@/components/layout/${P}Layout'`
          : `import { ${P}Layout } from '@/features/${n}/components/${P}Layout'`,
      );
    }
  }

  const path = n === 'home' ? '/' : `/${n}`;
  let routeLines: string[];
  if (!page.layout) {
    routeLines = [`<Route path="${page.dynamic ? `${path}/:id` : path}" element={<${P}Page />} />`];
  } else if (page.dynamic) {
    routeLines = [
      `<Route path="${path}" element={<${P}Layout />}>`,
      `  <Route path=":id" element={<${P}Page />} />`,
      `</Route>`,
    ];
  } else {
    routeLines = [
      `<Route path="${path}" element={<${P}Layout />}>`,
      `  <Route index element={<${P}Page />} />`,
      `</Route>`,
    ];
  }
  return { imports, routeLines };
}

// ---------- folder skeletons ----------

function skeleton(cfg: ProjectConfig): string[] {
  const { framework: fw, architecture: arch } = cfg;
  let dirs: string[];
  if (fw === 'react') {
    if (arch === 'tba') {
      dirs = ['assets', 'components/common', 'components/layout', 'components/ui', 'constants', 'hooks', 'pages', 'routes', 'services', 'store', 'types', 'utils'];
    } else if (arch === 'fba') {
      dirs = ['app/providers', 'features'];
    } else {
      dirs = ['app/providers', 'pages', 'features', 'shared/components/ui', 'shared/components/layout', 'shared/components/common', 'shared/hooks', 'shared/services', 'shared/utils', 'shared/types', 'shared/constants', 'store'];
    }
  } else if (arch === 'tba') {
    dirs = ['components/common', 'components/layout', 'components/ui', 'constants', 'hooks', 'lib', 'services', 'store', 'types', 'utils'];
  } else if (arch === 'fba') {
    dirs = ['features'];
  } else {
    dirs = ['features', 'shared/components/ui', 'shared/components/layout', 'shared/components/common', 'shared/hooks', 'shared/lib', 'shared/utils', 'shared/types', 'shared/constants', 'store'];
  }
  if (cfg.language === 'js') dirs = dirs.filter((d) => !d.endsWith('types'));
  return dirs.map((d) => `src/${d}`);
}

/** Adds a .gitkeep to every planned folder that would otherwise stay empty. */
function withGitkeep(files: FileOp[], dirs: string[]): FileOp[] {
  const out = [...files];
  for (const dir of dirs) {
    if (!out.some((f) => f.path.startsWith(`${dir}/`))) out.push({ path: `${dir}/.gitkeep`, content: '' });
  }
  return out;
}

// ---------- feature folder ----------

function featureSkeletonDirs(cfg: ProjectConfig, dir: string): string[] {
  const dirs = ['components', 'hooks', 'services', 'types'].filter((d) => cfg.language === 'ts' || d !== 'types');
  return dirs.map((d) => `${dir}/${d}`);
}

// ---------- pages ----------

export function planPage(cfg: ProjectConfig, page: PageSpec): FileOp[] {
  const loc = locate(cfg, page);
  const P = toPascal(page.name);
  const ce = codeExt(cfg);
  const files: FileOp[] = [];
  const dirs: string[] = [];

  if (cfg.framework === 'react') {
    files.push({ path: loc.pageFile, content: reactPageComponent(cfg, page, loc.pageFile) });
    if (loc.layoutFile) files.push({ path: loc.layoutFile, content: reactLayoutComponent(page) });
  } else {
    if (cfg.architecture === 'fba' && loc.componentFile) {
      files.push({ path: loc.componentFile, content: nextFeatureComponent(cfg, page, loc.componentFile) });
      files.push({ path: loc.pageFile, content: nextThinRoute(cfg, page) });
    } else {
      files.push({ path: loc.pageFile, content: nextInlineRoute(cfg, page, loc.pageFile) });
    }
    if (loc.layoutFile) files.push({ path: loc.layoutFile, content: nextLayout(cfg, page) });
  }

  if (loc.featureDir) {
    dirs.push(...featureSkeletonDirs(cfg, loc.featureDir));
    const exports: string[] = [];
    if (cfg.architecture === 'fba') {
      exports.push(`export { ${P}Page } from './${P}Page'`);
      if (cfg.framework === 'react' && page.layout) exports.push(`export { ${P}Layout } from './${P}Layout'`);
    }
    files.push({ path: `${loc.featureDir}/index.${ce}`, content: exports.length ? `${exports.join('\n')}\n` : `export {}\n` });
  }

  return withGitkeep(files, dirs);
}

// ---------- features (no page) ----------

export function planFeature(cfg: ProjectConfig, name: string): FileOp[] {
  const P = toPascal(name);
  const C = toCamel(name);
  const x = compExt(cfg);
  const ce = codeExt(cfg);
  const ts = cfg.language === 'ts';

  if (cfg.architecture === 'tba') {
    const files: FileOp[] = [
      {
        path: `src/components/${name}/${P}.${x}`,
        content: [`export function ${P}() {`, `  return <div>${toTitle(name)}</div>`, `}`, ''].join('\n'),
      },
      { path: `src/components/${name}/index.${ce}`, content: `export { ${P} } from './${P}'\n` },
      { path: `src/hooks/use${P}.${ce}`, content: [`export function use${P}() {`, `  return {}`, `}`, ''].join('\n') },
      { path: `src/services/${C}.service.${ce}`, content: `export const ${C}Service = {}\n` },
    ];
    if (ts) files.push({ path: `src/types/${name}.types.ts`, content: `export interface ${P} {}\n` });
    return files;
  }

  const dir = `src/features/${name}`;
  return withGitkeep([{ path: `${dir}/index.${ce}`, content: `export {}\n` }], featureSkeletonDirs(cfg, dir));
}

// ---------- whole project ----------

export interface ProjectPlanOptions {
  /** Content of the global stylesheet that Vite generated (React only). */
  indexCss?: string;
}

export function planProject(cfg: ProjectConfig, pages: PageSpec[], options: ProjectPlanOptions = {}): FileOp[] {
  const files: FileOp[] = [];
  const x = compExt(cfg);
  const ts = cfg.language === 'ts';

  if (cfg.framework === 'react') {
    const appDir = cfg.architecture === 'tba' ? 'src' : 'src/app';
    const appImport = cfg.architecture === 'tba' ? './App' : './app/App';
    const routerImport = cfg.architecture === 'tba' ? '@/routes' : './router';

    files.push({
      path: `src/main.${x}`,
      content: [
        `import { StrictMode } from 'react'`,
        `import { createRoot } from 'react-dom/client'`,
        `import './styles/index.css'`,
        `import App from '${appImport}'`,
        ``,
        `createRoot(document.getElementById('root')${ts ? '!' : ''}).render(`,
        `  <StrictMode>`,
        `    <App />`,
        `  </StrictMode>,`,
        `)`,
        ``,
      ].join('\n'),
    });
    files.push({
      path: `${appDir}/App.${x}`,
      content: [
        `import { BrowserRouter } from 'react-router-dom'`,
        `import { AppRouter } from '${routerImport}'`,
        ``,
        `export default function App() {`,
        `  return (`,
        `    <BrowserRouter>`,
        `      <AppRouter />`,
        `    </BrowserRouter>`,
        `  )`,
        `}`,
        ``,
      ].join('\n'),
    });
    files.push({ path: 'src/styles/index.css', content: options.indexCss ?? '/* Global styles */\n' });

    let router = routerTemplate();
    for (const page of pages) {
      const reg = reactRegistration(cfg, page);
      router = registerRoute(router, reg.imports, reg.routeLines);
    }
    files.push({ path: routerFile(cfg), content: router });
  }

  const dirs = skeleton(cfg);
  for (const page of pages) {
    const pageFiles = planPage(cfg, page);
    // Folder placeholders of the page are re-added by withGitkeep below if still empty.
    files.push(...pageFiles.filter((f) => !f.path.endsWith('/.gitkeep')));
    for (const f of pageFiles) {
      if (f.path.endsWith('/.gitkeep')) dirs.push(f.path.slice(0, -'/.gitkeep'.length));
    }
  }

  return withGitkeep(files, dirs);
}
