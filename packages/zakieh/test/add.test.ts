import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addFeatureCommand, addPageCommand } from '../src/commands/add';
import { configFile, exists, writeFiles } from '../src/fsx';
import { planProject } from '../src/plan';
import type { ProjectConfig } from '../src/types';

vi.mock('@clack/prompts', () => ({
  intro: vi.fn(),
  outro: vi.fn(),
  note: vi.fn(),
  log: { info: vi.fn(), warn: vi.fn(), success: vi.fn(), step: vi.fn(), message: vi.fn() },
}));

const cfg: ProjectConfig = { framework: 'react', language: 'ts', architecture: 'hybrid', srcDir: 'src', alias: '@/' };
let dir: string;
let previous: string;

beforeEach(async () => {
  previous = process.cwd();
  dir = await mkdtemp(path.join(tmpdir(), 'zakieh-'));
  await writeFiles(dir, [...planProject(cfg, [{ name: 'home', dynamic: false, layout: false }]), configFile(cfg)]);
  process.chdir(dir);
});

afterEach(async () => {
  process.chdir(previous);
  await rm(dir, { recursive: true, force: true });
});

describe('zakieh add', () => {
  it('adds a page and registers its route', async () => {
    await addPageCommand('About Us', {});
    expect(await exists(path.join(dir, 'src/pages/AboutUsPage.tsx'))).toBe(true);
    const router = await readFile(path.join(dir, 'src/app/router.tsx'), 'utf8');
    expect(router).toContain(`<Route path="/about-us" element={<AboutUsPage />} />`);
  });

  it('refuses to overwrite an existing page and changes nothing', async () => {
    await expect(addPageCommand('home', {})).rejects.toThrow(/already exist/);
  });

  it('works from a sub-folder of the project', async () => {
    process.chdir(path.join(dir, 'src'));
    await addPageCommand('faq', {});
    expect(await exists(path.join(dir, 'src/pages/FaqPage.tsx'))).toBe(true);
  });

  it('dry run writes nothing', async () => {
    await addPageCommand('contact', { dryRun: true });
    expect(await exists(path.join(dir, 'src/pages/ContactPage.tsx'))).toBe(false);
  });

  it('adds a feature', async () => {
    await addFeatureCommand('auth', {});
    expect(await exists(path.join(dir, 'src/features/auth/index.ts'))).toBe(true);
  });

  it('rejects reserved and invalid names', async () => {
    await expect(addPageCommand('api', {})).rejects.toThrow(/reserved/);
    await expect(addFeatureCommand('من', {})).rejects.toThrow(/English letters/);
  });

  it('fails clearly outside a zakieh project', async () => {
    process.chdir(tmpdir());
    await expect(addPageCommand('x', {})).rejects.toThrow(/zakieh.config.json/);
  });
});
