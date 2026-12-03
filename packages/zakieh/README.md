# Zakieh

**Scaffold a Next.js or React project with the folder architecture you choose — by answering a few questions.**

[العربية](README.ar.md) · [Architectures](docs/ARCHITECTURES.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)

> **Status: v0.1.** The core is implemented and tested. Zakieh is not on npm yet, so for now run it from source (see [Try it from source](#try-it-from-source)). Follow the [roadmap](ROADMAP.md) for what comes next.

## Why Zakieh exists

Every time I started a new project, I spent the first stretch of time on the same small things: creating folders, deciding where files should go, adding pages, wiring routes, and adjusting the setup until it felt right. None of it is hard, but all of it takes time, and I kept repeating it.

Zakieh is my answer to that. Instead of rebuilding the same structure by hand, you answer a few questions and get a project laid out the way you want, ready to work in.

## What it does

When you create a project, Zakieh asks you for:

- the framework: Next.js (App Router) or React (Vite)
- the language: TypeScript or JavaScript
- the architecture: **TBA** (type-based), **FBA** (feature-based) or **Hybrid** (a mix of both)
- how many pages the site has, and their names
- which pages are dynamic (a detail route such as `/products/[id]`) and which have their own layout

It then shows you the folder tree for confirmation, generates the project, and optionally initializes git and installs the dependencies. The base project comes from the official tools (`create-next-app` and `create-vite`), so it stays up to date with the frameworks.

Later, you can keep growing the project with the same structure:

```bash
zakieh add page about
zakieh add feature cart
```

## Usage

Once published to npm:

```bash
npm create zakieh@latest
```

A non-interactive form for scripts and CI:

```bash
npm create zakieh@latest my-app -- --framework next --arch hybrid --pages home,about,contact --yes
```

Useful flags for `create`: `--framework next|react`, `--lang ts|js`, `--arch tba|fba|hybrid`, `--pages a,b,c`, `--dynamic a,b`, `--layout a,b`, `--pm npm|pnpm|yarn|bun`, `--no-install`, `--no-git`, `--no-credit` (leaves the credit line out of the generated README), `--dry-run` and `-y`.

## Try it from source

Requirements: Node.js 20+ and pnpm.

```bash
git clone https://github.com/Houzayfa-Zakieh/zakieh.git
cd zakieh
pnpm install
pnpm build
node packages/zakieh/dist/bin.js create
```

## Architectures

| | TBA | FBA | Hybrid |
| --- | --- | --- | --- |
| Organized by | File type | Feature / page | Features + shared layer |
| Good fit for | Small projects | Medium and large projects | Most projects |

See [docs/ARCHITECTURES.md](docs/ARCHITECTURES.md) for the full folder trees of each one, for both React and Next.js.

## Contributing

Ideas, bug reports and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

[MIT](LICENSE) © 2026 Houzayfa Zakieh (حذيفة زكيه)

## Author

Built by **Houzayfa Zakieh (حذيفة زكيه)**, frontend developer — [zakieh.dev](https://zakieh.dev)
