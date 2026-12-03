import { expect, it } from 'vitest';
import { renderTree } from '../src/tree';

it('renders a folder tree and hides .gitkeep files', () => {
  const out = renderTree(['src/a/.gitkeep', 'src/b/file.ts', 'src/index.ts'], 'demo');
  expect(out).toBe(['demo/', '└─ src/', '   ├─ a/', '   ├─ b/', '   │  └─ file.ts', '   └─ index.ts'].join('\n'));
});
