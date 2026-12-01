# Contributing to Purtl

Thanks for considering a contribution. Purtl aims to remain a small, understandable static portal that anyone can customise through YAML.

## Before submitting a change

- Open an issue first for substantial changes or new content types so the approach can be discussed.
- Keep configuration compatible with existing portals where practical.
- Avoid introducing a build dependency unless there is a compelling technical reason.
- Update `docs/configuration.md`, relevant examples and automated tests when adding or modifying YAML fields.
- Do not include private links, credentials, student information or proprietary material in examples or test fixtures.

## Local development

Run a local HTTP server:

```sh
python3 -m http.server 8000
```

Run tests with Node.js:

```sh
node --test tests/smoke.test.js
```

Check wide and narrow viewport widths in a browser. In particular, verify keyboard navigation, external-link target behaviour, pinned resources and the independent title/search/footer switches.

## Pull request guidance

Make changes in a short-lived branch. Describe the reason for the change, user-facing behaviour, any schema migration, and how it was tested. Keep formatting in the project conventions (two-space YAML indentation, plain JavaScript and component-oriented CSS). Link an issue if relevant.

By submitting a contribution, you agree to contribute it under the repository's MIT licence. Be respectful and constructive in issue and pull-request discussions.
