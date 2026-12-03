import { describe, expect, it } from 'vitest';
import { registerRoute, routerTemplate } from '../src/router';

describe('registerRoute', () => {
  it('inserts imports and routes above the markers', () => {
    const out = registerRoute(routerTemplate(), [`import { A } from '@/a'`], [`<Route path="/a" element={<A />} />`]);
    expect(out).toContain(`import { A } from '@/a'\n// zakieh:imports`);
    expect(out).toContain(`      <Route path="/a" element={<A />} />\n      {/* zakieh:routes */}`);
  });
  it('does not duplicate an import that is already there', () => {
    const once = registerRoute(routerTemplate(), [`import { A } from '@/a'`], [`<Route path="/a" element={<A />} />`]);
    const twice = registerRoute(once, [`import { A } from '@/a'`], [`<Route path="/b" element={<A />} />`]);
    expect(twice.match(/import \{ A \}/g)).toHaveLength(1);
  });
  it('throws a helpful error when the markers are missing', () => {
    expect(() => registerRoute('export {}', [], [])).toThrow(/markers/);
  });
});
