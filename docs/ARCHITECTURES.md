# Architectures

Zakieh supports three folder architectures. They differ in one thing: **where a file goes** — by its type (TBA), by the feature it belongs to (FBA), or a mix of both (Hybrid).

The examples below use two static pages, `home` and `products`, with TypeScript. Empty folders are kept in git with a `.gitkeep` file (not shown).

| | TBA | FBA | Hybrid |
| --- | --- | --- | --- |
| Organized by | File type | Feature / page | Features + shared layer |
| Good fit for | Small projects, landing sites | Medium and large projects | Most projects (default suggestion) |
| A new page adds | One file in each type folder | One self-contained folder | A feature folder + a thin route file |

## TBA — Type-Based

Files are grouped by what they are: components, hooks, services, and so on. Simple to learn and quick to start; it gets harder to navigate as the number of pages grows.

React (Vite):

```text
src/
├─ assets/
├─ components/
│  ├─ common/
│  ├─ layout/
│  └─ ui/
├─ constants/
├─ hooks/
├─ pages/
│  ├─ HomePage.tsx
│  └─ ProductsPage.tsx
├─ routes/
│  └─ index.tsx
├─ services/
├─ store/
├─ styles/
│  └─ index.css
├─ types/
├─ utils/
├─ App.tsx
└─ main.tsx
```

Next.js (App Router):

```text
src/
├─ app/
│  ├─ products/
│  │  └─ page.tsx
│  ├─ favicon.ico
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
├─ components/
│  ├─ common/
│  ├─ layout/
│  └─ ui/
├─ constants/
├─ hooks/
├─ lib/
├─ services/
├─ store/
├─ types/
└─ utils/
```

## FBA — Feature-Based

Each page is a feature with its own folder that holds everything it needs. Other features import it only through its `index` file.

React (Vite):

```text
src/
├─ app/
│  ├─ providers/
│  ├─ App.tsx
│  └─ router.tsx
├─ features/
│  ├─ home/
│  │  ├─ components/
│  │  ├─ hooks/
│  │  ├─ services/
│  │  ├─ types/
│  │  ├─ HomePage.tsx
│  │  └─ index.ts
│  └─ products/
│     ├─ components/
│     ├─ hooks/
│     ├─ services/
│     ├─ types/
│     ├─ ProductsPage.tsx
│     └─ index.ts
├─ styles/
│  └─ index.css
└─ main.tsx
```

Next.js (App Router) — the `app/` files stay thin and import the page from its feature:

```text
src/
├─ app/
│  ├─ products/
│  │  └─ page.tsx
│  ├─ favicon.ico
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
└─ features/
   ├─ home/
   │  ├─ components/
   │  ├─ hooks/
   │  ├─ services/
   │  ├─ types/
   │  ├─ HomePage.tsx
   │  └─ index.ts
   └─ products/
      ├─ components/
      ├─ hooks/
      ├─ services/
      ├─ types/
      ├─ ProductsPage.tsx
      └─ index.ts
```

## Hybrid — FBA + TBA

Features live in their own folders (as in FBA), and anything shared between pages lives in `shared/`, grouped by type (as in TBA).

React (Vite) — `pages/` are thin and assemble features:

```text
src/
├─ app/
│  ├─ providers/
│  ├─ App.tsx
│  └─ router.tsx
├─ features/
│  ├─ home/
│  │  ├─ components/
│  │  ├─ hooks/
│  │  ├─ services/
│  │  ├─ types/
│  │  └─ index.ts
│  └─ products/
│     ├─ components/
│     ├─ hooks/
│     ├─ services/
│     ├─ types/
│     └─ index.ts
├─ pages/
│  ├─ HomePage.tsx
│  └─ ProductsPage.tsx
├─ shared/
│  ├─ components/
│  │  ├─ common/
│  │  ├─ layout/
│  │  └─ ui/
│  ├─ constants/
│  ├─ hooks/
│  ├─ services/
│  ├─ types/
│  └─ utils/
├─ store/
├─ styles/
│  └─ index.css
└─ main.tsx
```

Next.js (App Router):

```text
src/
├─ app/
│  ├─ products/
│  │  └─ page.tsx
│  ├─ favicon.ico
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
├─ features/
│  ├─ home/
│  │  ├─ components/
│  │  ├─ hooks/
│  │  ├─ services/
│  │  ├─ types/
│  │  └─ index.ts
│  └─ products/
│     ├─ components/
│     ├─ hooks/
│     ├─ services/
│     ├─ types/
│     └─ index.ts
├─ shared/
│  ├─ components/
│  │  ├─ common/
│  │  ├─ layout/
│  │  └─ ui/
│  ├─ constants/
│  ├─ hooks/
│  ├─ lib/
│  ├─ types/
│  └─ utils/
└─ store/
```

## Rules shared by all three

- The `@/` path alias points to `src/`.
- Every feature folder has an `index` file for its public API.
- Page names are converted automatically: `PascalCase` for components, `kebab-case` for routes and folders, `camelCase` for variables.
- A **dynamic** page creates a detail route: `/name/[id]` in Next.js and `/name/:id` in React Router. If you also want a list page at `/name`, add a second page.
- A page can have its own **layout**: a `layout.tsx` next to the route in Next.js, or a layout route with `<Outlet />` in React Router. The "home" page cannot be dynamic or have a layout.
- A page called `home` is the `/` route. If your list has no `home`, Zakieh adds one.
- In React, routes are registered in the router file (`src/routes/index.tsx` for TBA, `src/app/router.tsx` for FBA and Hybrid). It contains two marker comments (`zakieh:imports` and `zakieh:routes`) that `zakieh add page` uses, so keep them.
- The chosen architecture is saved in `zakieh.config.json`, so later commands (`zakieh add page`, `zakieh add feature`) follow the same structure.
- In Next.js, the starter files from `create-next-app` (`layout.tsx`, `globals.css`, the favicon) stay where they are.
