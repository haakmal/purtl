# Appearance and icons

Purtl uses a restrained, Tailwind-inspired visual language with softly rounded cards, subtle borders, ample horizontal space and responsive typography. It is implemented with ordinary CSS; Tailwind is **not** required.

## Change theme colours

In `portal.yaml`:

```yaml
theme:
  primary: "#4f46e5"  # main identity and focus
  accent: "#0f766e"   # pinned icons, notes and period chip
```

Any 3- or 6-digit hex colours are accepted. Invalid values produce a configuration warning and fall back to indigo/teal defaults. The application computes a darker ink colour if a selected swatch is too pale for readable small text. Check combinations manually if you use highly saturated or very light brand colours.

The CSS variables in `assets/styles.css` are `--primary`, `--accent`, `--primary-ink`, `--accent-ink`, plus derived soft tints and neutral surfaces. To change spacing, card radius, responsive breakpoints, shadows or typography for your own fork, modify the stylesheet rather than adding unrelated YAML options.

## Title and footer regions

Set `portal.title_area.enabled: true` to show a soft primary-tinted introductory surface with title and description. With `false`, that surface disappears entirely. Search remains in the global header at the same prominent size, when enabled; no placeholder row remains. Footer display is independent of this setting.

Footer links form a compact navigation row in a muted text style, with a small directional icon and a colour change on hover or focus. They wrap naturally on smaller screens. Use short link titles, generally one to three words, such as `Contact`, `Policies` or `Feedback`. The footer's text, links and optional Purtl credit can be configured individually; see [Configuration](configuration.md#footer).

## Choose icons

Purtl uses [Lucide](https://lucide.dev/icons/). Enter an icon's kebab-case name in a link entry:

```yaml
- type: link
  title: "Reference books"
  url: "https://example.org/"
  icon: "book-open"
```

Useful examples include `book-open`, `folder-open`, `calendar-days`, `calculator`, `file-text`, `map`, `chart-column`, `graduation-cap`, `clipboard-check`, `users`, `mail`, `wrench`, `image`, `library`, `shapes`, `git-branch` and `accessibility`.

Missing or invalid icon names use a link fallback where possible. Icons are optional; no custom SVG files or artwork are required for content links. Footer links intentionally use a consistent directional icon rather than individually configured icons, keeping the footer visually quiet.

## External dependencies

The HTML loads Lucide and js-yaml via pinned jsDelivr CDN URLs. If users are offline or CDN requests are blocked, icons display basic placeholders and the limited YAML fallback parser is used. The project itself does not send tracking or analytics requests. For strict offline use or a Content Security Policy deployment, you can vendor the libraries and change their `<script>` paths in `index.html`, accounting for the libraries' respective licences.
