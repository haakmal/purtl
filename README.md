# Purtl

**A lightweight, YAML-driven portal for curated links and resources.**

Purtl is a single-page static web portal. Use it to organise teaching links, digital tools, reference libraries, studio resources or another collection. The first configuration is an example teaching portal; there is no teaching-specific logic in the renderer.

## Features

- A single `portal.yaml` file controls portal identity, sections, section order, links, notes, pinned resources and optional academic period metadata.
- Each section independently chooses `layout: list` or `layout: grid`.
- `pinned: true` also displays an existing resource in Quick Access; there is no second copy to maintain in YAML.
- Optional plaintext note blocks (`type: text`) can appear anywhere among links. In grid sections, notes span the full width.
- Fast client-side search (`/` to focus; `Esc` to clear), full-width responsive sections, and no navigation sidebar.
- Icons use [Lucide](https://lucide.dev/icons/); set icon names in YAML.
- Theme colours are configured in YAML, without modifying CSS. The default aesthetic is a soft, indigo/teal palette with rounded cards.
- No database, account, tracking, build step, or deployment framework is required.

## Run locally

Opening `index.html` by double-clicking it will **not** work in most browsers because `fetch()` cannot load a local YAML file from a `file://` URL. Start a small static HTTP server in the project folder:

```sh
cd purtl
python3 -m http.server 8000
```

Open **http://localhost:8000/** in your browser. Stop the server with **Ctrl+C**.

Alternatively, use VS Code's Live Server extension or any equivalent static file server.

## Edit the portal

All content is defined in **`portal.yaml`**. Change the example information and URLs before sharing with your team; several demonstration links deliberately point to `example.org`.

```yaml
portal:
  title: "My resources"
  description: "A short introduction."
  # eyebrow: "Optional label above page title"
  # caption: "Optional header label"
  footer: "Optional footer text."

theme:
  primary: "#4f46e5" # indigo
  accent: "#0f766e"  # teal

quick_access:
  enabled: true
  title: "Start here"
  # eyebrow: "Optional label above quick-access heading"

settings:
  search: true

sections:
  - id: guides
    title: "Guides"
    description: "Help and references"
    layout: list # or grid
    enabled: true
    items:
      - type: text
        heading: "Before you start"
        content: "A brief note to visitors."
      - type: link
        title: "A useful resource"
        description: "Optional short description"
        url: "https://example.org/"
        icon: "book-open"
        pinned: true
        enabled: true
        new_tab: true
```

**Field reference**

| Field | Meaning |
| --- | --- |
| `portal.title` | Main page heading; defaults to “Resource portal”. |
| `portal.eyebrow`, `description`, `caption`, `footer` | Optional text in corresponding positions. |
| `portal.period` | Optional metadata indicator, described below. |
| `theme.primary`, `theme.accent` | Optional colours for the site identity and secondary highlights. Hex values such as `#4f46e5`; defaults are indigo and teal. |
| `quick_access.enabled` | Hide/show automatically collected pinned links. Defaults to true. |
| `quick_access.title`, `eyebrow` | Heading and optional small label for the pinned area. |
| `settings.search` | Enable or disable search. Defaults to true. |
| `sections[].id` | URL anchor and stable identifier; should be unique and use letters, numbers or hyphens. |
| `sections[].title`, `description` | Section heading and optional supporting text. |
| `sections[].layout` | `list` (default) or `grid`; independent for each section. |
| `sections[].enabled` | Set `false` to hide a whole section. |
| `sections[].items[]` | An ordered mixture of `link` and `text` items. |
| Link `title`, `url` | Required fields; links without valid HTTP(S), mailto or relative URLs are skipped. |
| Link `description`, `icon` | Optional description and Lucide icon name (`link` default). |
| Link `pinned` | `true` makes the link appear in Quick Access as well. |
| Link `enabled` | `false` hides the item everywhere, including Quick Access. |
| Link `new_tab` | Override link-opening behaviour. Absolute external HTTP(S) links open a new tab by default; relative links do not. |
| Link `tags` | Optional array of extra keywords to include in search; not displayed. |
| Text `heading`, `content` | Optional heading and plain text. Use `>` or `|` for longer text. |

### Appearance and layout

The interface uses all available viewport width (with responsive side padding), and there is **no table-of-contents sidebar**. At large viewport widths, list sections flow into two or three columns of compact resource rows. Grid sections expand to fit their available space. The first layout is intended for a practical resource directory, not a metrics dashboard.

Two YAML colours control the visual identity:

```yaml
theme:
  primary: "#4f46e5"  # Indigo: logo, search focus, grid/list icons, softly tinted header
  accent: "#0f766e"   # Teal: period chip, pinned-resource icons, text notes
```

Both values must be quoted 3- or 6-digit hexadecimal codes. Invalid colours fall back to defaults and generate a warning. If a chosen colour is too light to use for text, Purtl automatically calculates a darker, legible text variant while preserving the original value for background tints. The layout, radii, typography, and neutral colours remain in `assets/styles.css`; only the two brand colours are controlled by YAML. Purtl uses Tailwind-inspired colour and spacing principles, but **does not require Tailwind CSS or a build step**.

The optional `portal.eyebrow`, `portal.caption` and `quick_access.eyebrow` fields remain available, but are omitted from the example configuration. Sections no longer render numbered eyebrow labels or redundant resource counters.

### Academic period indicator

The academic period is entirely optional and is **only a header label**, not a filter for courses or resources. It is configured in `portal.period`.

Manual **term** example:

```yaml
period:
  enabled: true
  mode: manual
  system: terms
  year: 2027
  current: 1
```

Manual **semester** example (switch the system; nothing else changes):

```yaml
period:
  enabled: true
  mode: manual
  system: semesters
  year: 2027
  current: 2
```

Automatic mode uses your supplied date boundaries, using the visitor's local date. Outside a configured period, it displays the year only. There are no hard-coded university teaching dates.

```yaml
period:
  enabled: true
  mode: automatic
  system: semesters
  year: auto
  schedule:
    - current: 1
      start: "2027-02-01"
      end: "2027-06-30"
    - current: 2
      start: "2027-07-01"
      end: "2027-11-30"
```

The `schedule` fields require `YYYY-MM-DD` dates (quoted as strings). You may also add `label: "Summer term"` to any matching period for custom wording. With `system: custom`, use `prefix: "BLOCK"` to display a label such as `2027 · BLOCK 2`.

Set `enabled: false` or remove the `period` block entirely if you don't need it.

### Icons

All icons come from [Lucide's icon catalogue](https://lucide.dev/icons/). In YAML, enter the kebab-case name shown on the catalogue page, without an image path.

Common choices:

`accessibility`, `archive`, `arrow-up-right`, `book-open`, `briefcase-business`, `building-2`, `calendar-days`, `calculator`, `chart-column`, `check-check`, `clipboard-check`, `clipboard-list`, `code-2`, `file-text`, `folder-open`, `git-branch`, `graduation-cap`, `heart-handshake`, `help-circle`, `home`, `image`, `info`, `layers`, `layout-grid`, `library`, `lightbulb`, `link`, `list`, `mail`, `map`, `message-circle`, `monitor`, `notebook-pen`, `panel-top`, `search`, `settings`, `shapes`, `shield-check`, `square-arrow-out-up-right`, `star`, `users`, `wrench`.

## Deployment

Purtl works on **GitHub Pages**, on any static hosting service, or under a subdirectory of an existing site. Keep the project files together and serve the folder as static files. No server-side logic is necessary.

For GitHub Pages using a branch:

1. Create a repository (for example `purtl`) and push the files to `main`.
2. In your repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, **main**, and **/(root)**.
4. The portal will be hosted at your GitHub Pages URL. Check the URL GitHub provides.

Link URLs are used as written. External `https://` URLs work anywhere. For links to files *inside the same portal*, prefer `./relative-path` so they continue to work under a GitHub Pages project subdirectory. An initial `/` points to the hostname root instead.

## Dependencies and compatibility

The page uses two version-pinned browser libraries, loaded from a CDN:

- [`js-yaml` 4.1.0](https://github.com/nodeca/js-yaml) for complete YAML parsing ([MIT](https://github.com/nodeca/js-yaml/blob/4.1.0/LICENSE));
- [`lucide` 0.468.0](https://lucide.dev/) for icons ([ISC](https://lucide.dev/license)).

**No package manager or build process is required**, but these scripts need an internet connection when the page loads. If the YAML library is unavailable, a bundled small YAML parser supports the example configurations and basic YAML mappings/sequences; advanced YAML features (anchors, tags, inline collection syntax) require `js-yaml`. If the Lucide CDN is unavailable, simple placeholder symbols appear in place of icons. For a fully offline future release, vendor both libraries locally.

Text is inserted as text, not HTML. URLs are restricted to HTTP(S), `mailto:`, or valid relative routes. A public portal should contain no passwords, private files, or confidential information: the YAML is accessible to anyone who can access the page.

## Tests

The included smoke tests use Node.js's built-in test runner (no npm dependencies):

```sh
node --test tests/smoke.test.js
```

## Example configuration

`examples/studio-resources.yaml` shows an entirely different portal. `examples/teaching-resources.yaml` holds the tested teaching sample independently of the user-editable `portal.yaml`. To preview it, temporarily replace the root `portal.yaml` with a copy of that file (back up your original first).

## Scope of the prototype

This is the second functional increment (0.2.0), building on the YAML-driven first prototype. The 0.2.0 overlay patch intentionally does not include `portal.yaml` so an existing customised portal remains intact. It does **not** include user authentication, visual YAML editing, nested groups, content syncing, calendars, or live integrations. Select an open-source licence before publishing a public repository; no project licence has been chosen in this prototype.
