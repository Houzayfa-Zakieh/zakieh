import { MAX_PAGES, RESERVED_NAMES } from './constants';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "About Us" / "aboutUs" / "about_us" -> "about-us". Non-latin characters are dropped. */
export function toKebab(input: string): string {
  return input
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export function toPascal(kebab: string): string {
  return kebab.split('-').filter(Boolean).map(cap).join('');
}

export function toCamel(kebab: string): string {
  const p = toPascal(kebab);
  return p.charAt(0).toLowerCase() + p.slice(1);
}

export function toTitle(kebab: string): string {
  return kebab.split('-').filter(Boolean).map(cap).join(' ');
}

/** Splits "home, about contact،faq" into raw names. Accepts commas (Latin and Arabic) and spaces. */
export function parseList(input: string): string[] {
  return input
    .split(/[,،\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Returns an error message, or undefined when the (already kebab-cased) name is usable. */
export function validateName(kebab: string, kind: 'page' | 'feature'): string | undefined {
  if (!kebab) {
    return `A ${kind} name must contain English letters or numbers (for example "about-us").`;
  }
  if (!/^[a-z]/.test(kebab)) {
    return `"${kebab}" must start with a letter.`;
  }
  if (RESERVED_NAMES.includes(kebab)) {
    return `"${kebab}" is a reserved name. Please choose another one.`;
  }
  return undefined;
}

export function validateProjectName(raw: string): string | undefined {
  const kebab = toKebab(raw);
  if (!kebab) return 'Use English letters or numbers, for example "my-app".';
  if (!/^[a-z]/.test(kebab)) return 'The project name must start with a letter.';
  return undefined;
}

export function validatePageCount(value: number): string | undefined {
  if (!Number.isInteger(value) || value < 1 || value > MAX_PAGES) {
    return `Enter a whole number between 1 and ${MAX_PAGES}.`;
  }
  return undefined;
}

/**
 * Normalizes a list of raw page names. Throws a readable error for invalid or duplicate names.
 */
export function normalizePageNames(raw: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    const kebab = toKebab(item);
    const problem = validateName(kebab, 'page');
    if (problem) throw new Error(`Invalid page name "${item}": ${problem}`);
    if (seen.has(kebab)) throw new Error(`The page "${kebab}" appears more than once.`);
    seen.add(kebab);
    result.push(kebab);
  }
  return result;
}
