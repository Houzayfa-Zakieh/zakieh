/**
 * The React router file contains two marker comments. New routes and imports are inserted
 * right above them, so `zakieh add page` never needs to parse JavaScript.
 */
export const IMPORTS_MARKER = 'zakieh:imports';
export const ROUTES_MARKER = 'zakieh:routes';

export function routerTemplate(): string {
  return [
    `import { Route, Routes } from 'react-router-dom'`,
    `// ${IMPORTS_MARKER}`,
    ``,
    `export function AppRouter() {`,
    `  return (`,
    `    <Routes>`,
    `      {/* ${ROUTES_MARKER} */}`,
    `    </Routes>`,
    `  )`,
    `}`,
    ``,
  ].join('\n');
}

export function registerRoute(source: string, imports: string[], routeLines: string[]): string {
  const lines = source.split('\n');
  const importsAt = lines.findIndex((l) => l.includes(IMPORTS_MARKER));
  const routesAt = lines.findIndex((l) => l.includes(ROUTES_MARKER));
  if (importsAt === -1 || routesAt === -1) {
    throw new Error(
      `Could not find the "${IMPORTS_MARKER}" and "${ROUTES_MARKER}" markers in the router file. ` +
        `Add the route manually, or restore the markers.`,
    );
  }
  const present = new Set(lines.map((l) => l.trim()));
  const newImports = imports.filter((i) => !present.has(i.trim()));
  const indent = /^\s*/.exec(lines[routesAt] ?? '')?.[0] ?? '';
  // Insert the later line first so the earlier index stays valid.
  lines.splice(routesAt, 0, ...routeLines.map((l) => indent + l));
  lines.splice(importsAt, 0, ...newImports);
  return lines.join('\n');
}
