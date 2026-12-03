# Contributing to Zakieh

Thank you for your interest. Zakieh is young, so feedback and ideas are as valuable as code.

## Ways to help

- **Report a bug**: open an issue with the command you ran, the options you chose, what you expected, and what happened. Include your Node.js version and operating system.
- **Suggest an architecture or option**: open an issue describing the folder structure and the kind of project it suits.
- **Improve the docs**: fixes to wording, examples and translations are welcome.
- **Send a pull request**: for anything bigger than a small fix, please open an issue first so we can agree on the approach.

## Development setup

The repository is a pnpm monorepo with two packages: `packages/zakieh` (the CLI) and `packages/create-zakieh` (the `npm create` wrapper).

```bash
git clone https://github.com/Houzayfa-Zakieh/zakieh.git
cd zakieh
pnpm install
pnpm build
pnpm typecheck
pnpm test
```

To try your changes: `node packages/zakieh/dist/bin.js create --dry-run`.

Requirements: Node.js 20 or newer and pnpm.

## Guidelines

- Keep changes focused: one pull request, one purpose.
- Add or update tests. Generated structures are covered by snapshot tests for every framework × architecture combination, so a change to a template should show up in a snapshot diff.
- Branch from `main` (`feat/...`, `fix/...`, `docs/...`) and open a pull request; direct pushes to `main` are not used.
- Use [Conventional Commits](https://www.conventionalcommits.org/) (for example `feat: add --dry-run to add page`).
- If you change generated output intentionally, update snapshots with `pnpm --filter zakieh test -- -u` and review the diff.
- Make sure generated projects build and pass their own lint step.

## Code of conduct

Be respectful and constructive. Disagreement about code is fine; disrespect toward people is not.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
