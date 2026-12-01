# Purtl 0.2.0 — Front-end refresh

## Changes

- Removed the left-hand table of contents and all related JavaScript and CSS.
- Full-width, responsive content area with adaptable list and grid layouts.
- Removed generated section-number eyebrows and section resource counts.
- Introduced a quieter, softly rounded editorial design with subtle Tailwind-like surfaces.
- Added two YAML-configurable colours with safe hexadecimal validation and automatically
  legible foreground colours for text and icons.
- Preserved existing links, pinned resources, search, text blocks and the academic-period display.
- Decoupled automated tests from your personal `portal.yaml` by introducing a teaching sample fixture.

## Add a theme to your existing `portal.yaml`

Append the following **top-level block** (not nested beneath `portal` or `settings`):

```yaml
theme:
  primary: "#4f46e5"
  accent: "#0f766e"
```

Both keys are optional. Without them, Purtl uses these colours automatically.
The rest of your `portal.yaml` is unchanged. Optional portal and quick-access eyebrow
fields still work, but no numbered labels are generated for sections.

## Apply the overlay patch to a Git repository

1. Confirm your working tree is clean with `git status` and create a safety branch:

   ```sh
   git switch -c update/purtl-0.2.0
   ```

2. Extract `purtl-v0.2.0-overlay.zip` **into your repository root**, allowing the
   included files to overwrite their old versions. This patch deliberately omits
   `portal.yaml` and does not remove any file containing your resources.
3. Optionally add the `theme:` block shown above to your `portal.yaml`.
4. Test from the project root:

   ```sh
   node --test tests/smoke.test.js
   python3 -m http.server 8000
   ```

   Open <http://localhost:8000> and check wide and narrow window sizes.
   Stop the local server with Ctrl+C.
5. Commit:

   ```sh
   git add .
   git commit -m "Refresh Purtl layout and add YAML colour theme"
   ```

### Rollback

- Before committing, discard the patch files with `git restore .` and remove any
  new untracked patch files using `git status` and `rm` as appropriate.
- After committing, use `git revert <commit-sha>` to create a new commit that
  undoes the update while preserving history.

## Notes

The visual language is inspired by modern Tailwind UI conventions, but Purtl remains
plain CSS and JavaScript without a build process. This release does not add Tailwind
as a dependency.
