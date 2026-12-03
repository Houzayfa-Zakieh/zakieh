export type Framework = 'next' | 'react';
export type Language = 'ts' | 'js';
export type Architecture = 'tba' | 'fba' | 'hybrid';
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

export interface ProjectConfig {
  framework: Framework;
  language: Language;
  architecture: Architecture;
  srcDir: 'src';
  alias: '@/';
}

export interface PageSpec {
  /** kebab-case name, e.g. "about-us". The page called "home" is the "/" route. */
  name: string;
  /** Generates a detail page at /<name>/[id] instead of /<name>. */
  dynamic: boolean;
  /** Generates a layout that wraps the page. */
  layout: boolean;
}

export interface FileOp {
  /** Path relative to the project root, always with forward slashes. */
  path: string;
  content: string;
}
