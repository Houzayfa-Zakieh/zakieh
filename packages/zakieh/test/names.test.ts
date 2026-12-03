import { describe, expect, it } from 'vitest';
import { normalizePageNames, parseList, toCamel, toKebab, toPascal, validateName, validatePageCount, validateProjectName } from '../src/names';

describe('case conversion', () => {
  it('converts to kebab-case', () => {
    expect(toKebab('About Us')).toBe('about-us');
    expect(toKebab('aboutUs')).toBe('about-us');
    expect(toKebab('about_us')).toBe('about-us');
    expect(toKebab('  --Hello  World-- ')).toBe('hello-world');
  });
  it('converts to PascalCase and camelCase', () => {
    expect(toPascal('about-us')).toBe('AboutUs');
    expect(toCamel('about-us')).toBe('aboutUs');
  });
  it('drops non-latin characters', () => {
    expect(toKebab('من نحن')).toBe('');
  });
});

describe('parseList', () => {
  it('accepts latin and arabic commas and spaces', () => {
    expect(parseList('home, about  contact،faq')).toEqual(['home', 'about', 'contact', 'faq']);
  });
});

describe('validation', () => {
  it('rejects empty, numeric-leading and reserved names', () => {
    expect(validateName('', 'page')).toMatch(/English letters/);
    expect(validateName('2fast', 'page')).toMatch(/start with a letter/);
    expect(validateName('api', 'page')).toMatch(/reserved/);
    expect(validateName('about', 'page')).toBeUndefined();
  });
  it('validates project names and page counts', () => {
    expect(validateProjectName('My App')).toBeUndefined();
    expect(validateProjectName('مشروع')).toBeDefined();
    expect(validatePageCount(0)).toBeDefined();
    expect(validatePageCount(31)).toBeDefined();
    expect(validatePageCount(3)).toBeUndefined();
    expect(validatePageCount(2.5)).toBeDefined();
  });
  it('normalizes page lists and rejects duplicates', () => {
    expect(normalizePageNames(['Home', 'About Us'])).toEqual(['home', 'about-us']);
    expect(() => normalizePageNames(['about', 'About'])).toThrow(/more than once/);
    expect(() => normalizePageNames(['api'])).toThrow(/reserved/);
  });
});
