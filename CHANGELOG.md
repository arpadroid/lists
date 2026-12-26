# Changelog

All notable changes to `@arpadroid/lists` are documented in this file.

## 1.1.0 - 2026-12-25

### Changed

- Aligned this package and its `@arpadroid` dependency requirements with the coordinated `1.1.0` release.

## 0.0.1 - 2026-12-24

### Changed

- Established the public package contract for browser ESM usage.
- Added explicit root and theme exports, custom-elements metadata, engine requirements, and public publish configuration.
- Removed Storybook-only subpath exports and unrelated peer dependency declarations.
- Limited the npm package to production runtime, declaration, theme, translation, manifest, and documentation files.
- Removed the build-tool type import from the public declaration barrel.
- Allowed `arpa-list` construction before parser-provided attributes are available while retaining explicit missing-id validation.
- Added the complete build, type-check, lint, and browser/Jest release gate sequence.

### Documentation

- Documented installation, browser requirements, custom-element registration, exports, theme imports, peer types, development commands, and licensing.
