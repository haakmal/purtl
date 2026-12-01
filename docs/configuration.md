# Configuration reference

`portal.yaml` is a UTF-8 YAML mapping. All sections and links are ordered as written. Indentation is significant; use spaces, not tabs. Quote hexadecimal colours because `#` begins a YAML comment. The complete sample is in [`portal.yaml`](../portal.yaml).

Purtl normalises configuration in `assets/portal-core.js`. Optional values generally default to visible/enabled unless documented otherwise. Unsupported link URLs are skipped with an on-page warning.

## Portal identity

```yaml
portal:
  header:
    title: "My Portal"
  title: "Resources"
  description: "A short introduction."
  eyebrow: "Optional small label"
  caption: "Optional top-bar text"
  title_area:
    enabled: true
```

| Key | Type | Default | Behaviour |
| --- | --- | --- | --- |
| `portal.header.title` | string | `purtl` | Text displayed beside the header icon. Independent of the page title and visible even when the title area is hidden. |
| `portal.title` | string | `Resource portal` | Large page title, used in the browser tab when the title area is visible. |
| `portal.description` | string | empty | Supporting paragraph in the title area. |
| `portal.eyebrow` | string | empty | Optional small label above the title; absent in default examples. |
| `portal.caption` | string | empty | Optional text in the top bar; hidden at narrow widths. |
| `portal.title_area.enabled` | boolean | `true` | Toggle large title/description area, independently of the footer. |

The header name is plain text and can be changed to any short label; a longer name is truncated visually when necessary, with its full value available in the link tooltip and accessible name. The decorative dot is displayed only for the default Purtl name. The logo icon and optional “Made with purtl.” credit remain product identity elements.

`portal.title_area: false` is accepted as a short form; prefer the documented mapping so future settings can be added without restructuring your YAML. The top bar and browser document title remain regardless of this switch. **Search stays in the global header** whenever `settings.search: true`, whether the title area is shown or hidden. Disabling the title area removes the entire introduction, so there is no search-only spacer.

## Footer

```yaml
portal:
  footer:
    enabled: true
    text: "Maintained by the teaching team."
    show_credit: true
    links:
      - title: "Contact"
        url: "mailto:contact@example.org"
        new_tab: false
      - title: "Guidelines"
        url: "https://example.org/guidelines"
        new_tab: true
      - title: "Old link"
        url: "https://example.org/old"
        enabled: false
```

| Key | Type | Default | Behaviour |
| --- | --- | --- | --- |
| `portal.footer.enabled` | boolean | `true` | Show/hide entire footer independently of title area. |
| `portal.footer.text` | string | empty | Optional footer caption. |
| `portal.footer.show_credit` | boolean | `true` | Show/hide the small `Made with purtl.` credit. |
| `portal.footer.links` | array | empty | Optional ordered links, rendered as a compact footer navigation row. |
| `portal.footer.links[].title` | string | required | Visible and accessible link label. |
| `portal.footer.links[].url` | string | required | `https:`, `http:`, `mailto:` or relative URL. |
| `portal.footer.links[].enabled` | boolean | `true` | Hide individual footer links when false. |
| `portal.footer.links[].new_tab` | boolean | automatic | Open in new tab when true. Defaults to true for absolute web links and false for relative and mailto links. |

Footer link URLs use the **same validation** as resource URLs. `javascript:`, `data:`, `file:`, invalid URLs, and links without titles are skipped. Footer entries are not included in search or Quick Access. No footer fields are required when the footer is disabled.

**Backward compatibility:** Purtl still accepts the older `portal.footer: "Some text"` form. It is treated as enabled footer text with no custom links. For new configurations use the mapping above. You can also use `portal.footer: false` to hide the footer, although the full mapping is recommended.

## Theme

```yaml
theme:
  primary: "#4f46e5"
  accent: "#0f766e"
```

Both optional colours accept 3- or 6-digit hexadecimal values. Primary defaults to `#4f46e5` and accent to `#0f766e`. Invalid colours fall back to defaults with a warning. The renderer computes darker ink variants for light colours to preserve readable text contrast. See [Appearance and icons](appearance-and-icons.md).

## Quick Access and search

```yaml
quick_access:
  enabled: true
  title: "Quick access"
  eyebrow: "Optional label"

settings:
  search: true
```

`quick_access.enabled` defaults to true, `quick_access.title` to `Quick access`, and `quick_access.eyebrow` to empty. Quick Access only appears when enabled and there are visible pinned links, and is hidden while searching. `settings.search` defaults to true; set false to remove the header search field and its `/` keyboard shortcut.

## Sections

```yaml
sections:
  - id: references
    title: "References"
    description: "Guides and resources"
    layout: list
    enabled: true
    items: []
```

| Key | Type | Default | Behaviour |
| --- | --- | --- | --- |
| `sections` | array | **required** | May be empty; controls order of all sections. |
| `sections[].id` | string | generated from title | Section anchor; prefer unique lower-case IDs with hyphens. |
| `sections[].title` | string | `Section N` | Heading displayed above resources. |
| `sections[].description` | string | empty | Optional plain-text paragraph under the heading. |
| `sections[].layout` | `list` or `grid` | `list` | Display layout for this section only. |
| `sections[].enabled` | boolean | `true` | Hide a section and all its resources, including pinned shortcuts. |
| `sections[].items` | array | empty | Ordered mix of link and text items. |

Duplicate section IDs receive a numeric suffix with a warning. Section descriptions are not HTML or Markdown.

## Link items

```yaml
- type: link
  title: "Reference library"
  description: "A short explanation"
  url: "https://example.org"
  icon: "book-open"
  pinned: true
  enabled: true
  new_tab: true
  tags: [reference, library]
```

| Key | Default | Behaviour |
| --- | --- | --- |
| `type` | `link` | May be omitted for links. |
| `title` | required | Text shown in list, grid and pinned representations. |
| `url` | required | Safe HTTP(S), mailto or relative URL. |
| `description` | empty | Additional small text. |
| `icon` | `link` | Lucide kebab-case icon name. |
| `pinned` | `false` | Add a Quick Access shortcut; does not remove original. |
| `enabled` | `true` | Hide resource everywhere when false. |
| `new_tab` | automatic | External HTTP(S) URLs open in a new tab by default. |
| `tags` | empty array | Search keywords; not rendered on cards. |

Relative URLs such as `./assets/file.pdf` resolve under the portal's current path. Absolute root URLs such as `/playgrounds` resolve at the domain root and may break on GitHub Pages subpaths. `http://` is supported but `https://` is preferred for public resources.

## Text items

```yaml
- type: text
  heading: "Please note"
  content: >
    A brief informational message. The full note spans
    all columns in a grid section.
```

`heading` and `content` are plain text. At least one must be non-empty. `>` joins folded YAML lines; `|` keeps line breaks. Text is displayed in an accent-tinted block and is not indexed by search. HTML and Markdown in text content are **not rendered as markup**.

## Period indicator

`portal.period` is optional and has no effect on content filtering. See [Academic period](academic-period.md).

## Compatibility and validation

Purtl uses js-yaml from a CDN for full YAML syntax support. If it is unavailable, a limited bundled parser supports the included examples and ordinary nested mappings, sequences and quoted values. Features such as YAML anchors, custom tags or inline collections may require js-yaml. For maximum portability, stick to the documented examples.

The page sanitises unsafe link protocols and inserts all user-defined strings as text, not HTML. This mitigates obvious unsafe values; it does **not** make the YAML a secure place for private material.
