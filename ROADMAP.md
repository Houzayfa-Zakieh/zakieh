# Roadmap

This is the plan for Zakieh. It is a work in progress and will change as the project grows. Items are marked as done once they are implemented.

## v0.1 — Core

- [x] Interactive prompts: project name, framework, language, architecture
- [x] Ask for the number of pages and their names, with validation (duplicates, reserved names)
- [x] Three architectures — TBA, FBA, Hybrid — for both Next.js (App Router) and React (Vite)
- [x] Generate the folder structure and the pages, including routes
- [x] Preview the folder tree and ask for confirmation before writing files
- [x] `zakieh add page` and `zakieh add feature`
- [x] `zakieh.config.json` so later commands follow the same architecture
- [x] Non-interactive mode (`--yes` and flags) for scripts and CI
- [x] Snapshot tests for every framework × architecture combination

## v0.2 — Optional extras

- [ ] Styling: Tailwind CSS or CSS Modules
- [ ] State management and data fetching options
- [ ] Arabic / RTL option with an i18n library and an Arabic font
- [ ] Prettier and Husky

## Release

- [ ] Publish `zakieh` and `create-zakieh` to npm
- [ ] Short demo of the full flow in the README
- [ ] Documentation site

## Later ideas

- Additional architectures (for example Feature-Sliced Design, Atomic, Clean)
- Saved presets (`--preset`)
- A command to update the tool and the generated structure
- Optional Docker and GitHub Actions setup for generated projects

Have an idea? Open an issue — see [CONTRIBUTING.md](CONTRIBUTING.md).
