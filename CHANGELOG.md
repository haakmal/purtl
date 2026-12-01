# Changelog

All notable project changes are documented here. Version numbers describe increments of the static prototype, not a promise of semantic-versioning stability before a 1.0 release.

## 0.3.2 — Configurable header title

- Added optional `portal.header.title` to customise the global header wordmark text, independently of the large title panel.
- Defaulted missing or empty labels to `purtl`, preserving the original styled header and its decorative dot.
- Updated document title and accessible home-link label to follow custom header identity.
- Allowed long header labels to truncate gracefully without compromising the prominent search field.
- Updated configuration docs, tests and sample YAML. Overlay upgrades preserve an existing `portal.yaml`.

## 0.3.1 — Search-first header layout

- Moved the resource search field into the global header, independent of the optional title area.
- Increased search width on desktop and provided a full-width second header row on smaller screens.
- Removed the search-only introduction and its extra vertical spacing when the title area is disabled.
- Preserved YAML settings, search keyboard shortcut, filtering, and independent footer visibility.
- Updated UI regression tests and public documentation.

## 0.3.0 — Configurable title/footer and public documentation

- Added `portal.title_area.enabled` to independently hide the large title/description region.
- Kept resource search available as a compact toolbar when the title area is hidden.
- Added `portal.footer.enabled`, `text`, `links[]` and `show_credit`.
- Added safe URL validation, new-tab behaviour and accessible markup for footer links.
- Preserved the legacy `portal.footer: "Footer text"` form for existing YAML configurations.
- Added complete `docs/` guides, updated project README, contribution guidance and licence.
- Added regression coverage for new options and examples.

## 0.2.0 — Full-width visual refresh

- Removed the contents sidebar and automatic section eyebrows.
- Adopted a responsive, softly rounded full-width directory layout.
- Added YAML primary/accent colours and theme validation.
- Preserved list/grid sections, pinned shortcuts, search and period metadata.

## 0.1.0 — Initial prototype

- YAML-driven links, sections, notes, search, pinned links and optional academic-period label.
- Static no-build architecture with basic tests and example configurations.
