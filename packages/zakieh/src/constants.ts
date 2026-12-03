export const AUTHOR_NAME = 'Houzayfa Zakieh';
export const AUTHOR_NAME_AR = 'حذيفة زكيه';
export const WEBSITE = 'https://zakieh.dev';

export const CONFIG_FILE = 'zakieh.config.json';
export const MAX_PAGES = 30;

/** Route names that would clash with framework folders or break generated code. */
export const RESERVED_NAMES = ['api', 'app', 'index', 'node-modules', 'public', 'src', 'static'];

export const REACT_ROUTER_VERSION = '^7.0.0';

/**
 * Generated projects add `zakieh` as a devDependency so `npx zakieh add page` works.
 * Keep this false until the package has been published to npm, otherwise `npm install`
 * in a generated project would fail with a 404.
 */
export const ADD_SELF_AS_DEV_DEPENDENCY = false;

export const ARCHITECTURE_LABELS = {
  tba: 'TBA — Type-Based: files grouped by what they are',
  fba: 'FBA — Feature-Based: files grouped by the feature they belong to',
  hybrid: 'Hybrid — features + a shared layer (recommended)',
} as const;
