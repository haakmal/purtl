# Purtl v0.3.0 — Overlay update

This release adds independently configurable title and footer regions, footer navigation links, and a complete public-facing documentation set. It is compatible with portals created using v0.2.0.

## What's included

- `portal.title_area.enabled`: hide/show the large page title and description. Search stays usable in compact form if `settings.search: true`.
- `portal.footer.enabled`: hide/show the complete footer independently of the title area.
- `portal.footer.text`, `show_credit` and `links[]`: configurable footer copy, credit and compact navigation links.
- Existing string footer configuration (`portal.footer: "..."`) continues to work.
- Updated example configurations, regression tests, README, complete `docs/` guides, changelog, contribution guide and MIT licence.

## Your portal.yaml will not be overwritten

The **overlay archive intentionally omits `portal.yaml`**. The full release archive includes the updated teaching example as its `portal.yaml`; use that archive for new installations, not for updating an existing customised portal.

To try the new controls, add or adapt this block under your existing `portal:` key:

```yaml
  title_area:
    enabled: true
  footer:
    enabled: true
    text: "Your footer text"
    show_credit: true
    links:
      - title: "Contact"
        url: "mailto:hello@example.org"
      - title: "Information"
        url: "https://example.org/"
```

Do **not** add a second `portal:` key. Remove or replace any existing `footer: "..."` line when switching to the mapping format above. Links may specify `enabled: false` or `new_tab: false` as needed.

## Apply patch in Git

1. Check local changes and make a safety branch:

   ```sh
   git status
   git switch -c update/purtl-0.3.0
   ```

2. Extract the overlay archive into the **repository root**, replacing the included files. It updates code, examples, tests and documentation but leaves `portal.yaml` untouched. Back up `examples/` first if you personally modified those demonstration files.
3. Update `portal.yaml` manually with the optional block above.
4. Validate and preview:

   ```sh
   node --test tests/smoke.test.js
   python3 -m http.server 8000
   ```

   Visit <http://localhost:8000/>; check title on/off, footer on/off, footer links and mobile layout. Stop the server with Ctrl+C.
5. Review `git diff`, then commit:

   ```sh
   git add .
   git commit -m "Add configurable title and footer and publish documentation"
   ```

## Rollback

Before committing, run `git restore .` to reset tracked files and inspect `git status` before manually deleting any new files introduced by the patch (such as `docs/`). **Do not delete your user-maintained portal.yaml.** If committed, run `git revert <commit-sha>` and push the revert to preserve repository history.

## Licensing note

An MIT `LICENSE` has been included as a conventional, permissive open-source baseline. Before public release, review the copyright attribution, licences of the CDN dependencies, and the sample content. This archive does not create or configure your GitHub repository for you.
