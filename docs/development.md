# Development and architecture

Purtl is designed as a small source-readable static application. A build pipeline is not required, and keeping configuration separate from presentation is a project principle.

## File roles

```text
index.html                Structural shell, script imports, section anchors
portal.yaml               User-maintained portal content
assets/portal-core.js     Pure configuration normalisation, URL validation,
                          period formatting, theme handling and search matching
assets/portal.js          DOM rendering, search events and YAML loading
assets/styles.css         Responsive layout, branding and component states
assets/yaml-lite.js       Bundled fallback YAML parser
tests/smoke.test.js       Node built-in test-runner checks
examples/                Teaching and studio example configurations
docs/                    This documentation set
```

`portal-core.js` exports a `PurtlCore` API to the browser and CommonJS to Node tests. `portal.js` uses normalised values, and creates anchors, headings, cards and notes with DOM methods. Portal-supplied text is inserted via `textContent`, not as untrusted HTML. UI configuration is read by `fetch('portal.yaml')` after the scripts load.

## Runtime flow

1. The HTML loads the YAML parser, Lucide icon library, bundled fallback parser and Purtl scripts.
2. `portal.js` fetches `portal.yaml` without a persistent fetch cache.
3. The parser produces an object; `PurtlCore.normaliseConfig()` validates it, supplies defaults and skips unsafe links.
4. The renderer sets colours, optional title/search/footer states, pinned links and all sections.
5. Search re-renders matching sections, with pinned shortcuts hidden while a query is active.

The title area, footer and search are independent switches; they must not be coupled in future UI changes. Search belongs to the global header, not the introductory panel. When the title area is disabled, no introduction or search-only spacer should be rendered.

## Dependencies

The HTML currently loads these pinned browser libraries from jsDelivr:

- `js-yaml@4.1.0` — full YAML parsing, MIT licence.
- `lucide@0.468.0` — icon set, ISC licence.

The bundled fallback supports common YAML structures but is not feature-complete. Lucide's library is not bundled. If you replace CDNs or vendor dependencies, review upstream licences and test icon names, parser behaviour and content security policies.

## Tests

Node.js is only required to run tests or contribute to core code:

```sh
node --test tests/smoke.test.js
```

Tests cover YAML fixtures, mixed list/grid sections, pinning, safe URLs, academic periods, theme colours, independent header/footer toggles, footer link filtering and simulated DOM rendering. Changes to the configuration schema should include fixture and test updates and a documentation change.

Manual browser checks are still necessary after layout changes, especially for mobile wrapping, focus outlines and user-supplied colour schemes. The Node DOM simulator is not a pixel-accurate browser.

## Extending Purtl

- Add **configuration parsing** in `portal-core.js` with safe defaults and documentation.
- Add **rendering** in `portal.js` using DOM methods and anchors for navigation. Avoid `innerHTML` for YAML-sourced values.
- Put **presentation** in `assets/styles.css`, keeping selectors component-oriented.
- Avoid mandatory build tools, user accounts, database tables and editor interfaces; these work against Purtl's small-static-tool purpose.
- Keep relative paths for application assets to support GitHub Pages repository subdirectories.
- Ensure `enabled: false` continues to mean hidden, and that old `portal.footer: "..."` values remain readable.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for how to make a pull request.
