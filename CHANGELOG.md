# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-12-03

### Changed
- Generated projects now include `zakieh` as a devDependency, so `zakieh add page` and `zakieh add feature` work right after creation.
- Releases are published from GitHub Actions with npm trusted publishing and staged approval, with no long-lived token.

## [0.1.0] - 2026-12-03

### Added
- `zakieh create`: interactive and non-interactive project creation for Next.js (App Router) and React (Vite), in TypeScript or JavaScript.
- Three architectures: TBA, FBA and Hybrid.
- Page names with validation, dynamic detail routes and per-page layouts.
- Folder tree preview with confirmation, `--dry-run`, optional git initialization and dependency installation.
- `zakieh add page` and `zakieh add feature`, driven by `zakieh.config.json`.
- `create-zakieh` package for `npm create zakieh@latest`.

[0.1.1]: https://github.com/Houzayfa-Zakieh/zakieh/releases/tag/v0.1.1
[0.1.0]: https://github.com/Houzayfa-Zakieh/zakieh/releases/tag/v0.1.0
