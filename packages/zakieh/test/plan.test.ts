import { describe, expect, it } from 'vitest';
import { planFeature, planPage, planProject, reactRegistration } from '../src/plan';
import type { Architecture, Framework, Language, PageSpec, ProjectConfig } from '../src/types';

const pages: PageSpec[] = [
  { name: 'home', dynamic: false, layout: false },
  { name: 'about-us', dynamic: false, layout: false },
  { name: 'products', dynamic: true, layout: false },
  { name: 'dashboard', dynamic: false, layout: true },
  { name: 'orders', dynamic: true, layout: true },
];

const cfgOf = (framework: Framework, language: Language, architecture: Architecture): ProjectConfig => ({
  framework,
  language,
  architecture,
  srcDir: 'src',
  alias: '@/',
});

const dump = (files: { path: string; content: string }[]) =>
  [...files]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((f) => `=== ${f.path}\n${f.content}`)
    .join('\n');

describe('project plan snapshots (framework x architecture x language)', () => {
  for (const framework of ['react', 'next'] as const) {
    for (const architecture of ['tba', 'fba', 'hybrid'] as const) {
      for (const language of ['ts', 'js'] as const) {
        it(`${framework} / ${architecture} / ${language}`, () => {
          const files = planProject(cfgOf(framework, language, architecture), pages, { indexCss: '/* css */\n' });
          expect(dump(files)).toMatchSnapshot();
        });
      }
    }
  }
});

describe('plan invariants', () => {
  it('never plans the same path twice', () => {
    for (const framework of ['react', 'next'] as const) {
      for (const architecture of ['tba', 'fba', 'hybrid'] as const) {
        const files = planProject(cfgOf(framework, 'ts', architecture), pages);
        const paths = files.map((f) => f.path);
        expect(new Set(paths).size).toBe(paths.length);
      }
    }
  });
  it('does not create types folders for JavaScript projects', () => {
    const files = planProject(cfgOf('react', 'js', 'hybrid'), pages);
    expect(files.some((f) => /\/types\//.test(f.path))).toBe(false);
  });
  it('places the home page at the root route in Next.js', () => {
    const files = planProject(cfgOf('next', 'ts', 'tba'), [{ name: 'home', dynamic: false, layout: false }]);
    expect(files.some((f) => f.path === 'src/app/page.tsx')).toBe(true);
  });
});

describe('react route registration', () => {
  const cfg = cfgOf('react', 'ts', 'fba');
  it('registers a plain page', () => {
    const r = reactRegistration(cfg, pages[1]!);
    expect(r.imports).toEqual([`import { AboutUsPage } from '@/features/about-us'`]);
    expect(r.routeLines).toEqual([`<Route path="/about-us" element={<AboutUsPage />} />`]);
  });
  it('registers a dynamic page with a layout as nested routes', () => {
    const r = reactRegistration(cfg, pages[4]!);
    expect(r.routeLines).toEqual([
      `<Route path="/orders" element={<OrdersLayout />}>`,
      `  <Route path=":id" element={<OrdersPage />} />`,
      `</Route>`,
    ]);
  });
});

describe('add helpers', () => {
  it('planPage in TBA React creates a page and a layout file', () => {
    const files = planPage(cfgOf('react', 'ts', 'tba'), { name: 'faq', dynamic: false, layout: true });
    expect(files.map((f) => f.path).sort()).toEqual(['src/components/layout/FaqLayout.tsx', 'src/pages/FaqPage.tsx']);
  });
  it('planFeature in FBA creates a feature folder', () => {
    const paths = planFeature(cfgOf('next', 'ts', 'fba'), 'cart').map((f) => f.path);
    expect(paths).toContain('src/features/cart/index.ts');
    expect(paths).toContain('src/features/cart/hooks/.gitkeep');
  });
  it('planFeature in TBA creates one file per type folder', () => {
    const paths = planFeature(cfgOf('react', 'ts', 'tba'), 'cart').map((f) => f.path);
    expect(paths).toEqual([
      'src/components/cart/Cart.tsx',
      'src/components/cart/index.ts',
      'src/hooks/useCart.ts',
      'src/services/cart.service.ts',
      'src/types/cart.types.ts',
    ]);
  });
});
