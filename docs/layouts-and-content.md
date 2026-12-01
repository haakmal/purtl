# Layouts and content

Purtl is a single-page collection of independent sections. Each section can contain link cards and short text notes. The order in YAML is the order on screen. There are no hard-coded teaching categories.

## List layout

```yaml
sections:
  - id: guidance
    title: "Guidance"
    layout: list
    items:
      - type: link
        title: "Accessibility reference"
        url: "https://www.w3.org/WAI/"
        icon: "accessibility"
```

List items show an icon, a title, an optional description and an arrow. On large screens, a list section uses two columns (three on very wide displays); on narrow screens, one column. The rows use the full available content width instead of a separate navigation sidebar.

## Grid layout

```yaml
sections:
  - id: tools
    title: "Tools"
    layout: grid
    items:
      - type: link
        title: "Sketchbook"
        description: "A creative tool"
        url: "https://example.org/"
        icon: "pencil"
```

Grid items use responsive cards. The number of columns is automatically determined by width rather than a YAML column count. For complex content or image thumbnails, the current renderer is deliberately limited; Purtl is not a page builder.

## Text blocks

Add `type: text` anywhere in `items` to display a supporting note. In both grid and list layouts, text notes span the whole row. An optional `heading` is displayed above the text. Content is plain text; HTML and Markdown are escaped.

```yaml
- type: text
  heading: "Before using these resources"
  content: |
    Read the short guide first.
    Contact your team if a link is out of date.
```

## Quick Access

Set `pinned: true` on any enabled link. Purtl collects those links into Quick Access without duplicating the underlying YAML entry. The link remains in its original section, where it continues to appear in the order given. Pinning links in disabled sections or setting their `enabled` flag to false will not expose them.

Quick Access uses a card presentation independent of the source section's list/grid setting. It is optional; set `quick_access.enabled: false` to remove it. Pinned shortcuts do not appear during an active search, avoiding duplicate search results.

## Search

The wide search field sits in the global header on desktop and occupies its own full-width header row on narrower screens. It matches link titles, descriptions, tags, and section headings/descriptions. It does not search text notes or footer links. A matching section heading/description shows all links and notes in that section. A matching individual link shows its section, with only matching links. Press `/` from elsewhere on the page to focus search and **Esc** to clear search; if the field is already empty, Esc removes focus.

The title area (`portal.title_area.enabled`) and the search control (`settings.search`) are independent. The search field stays in the header in both cases. Disabling the title area removes the entire introductory panel and its spacing; disabling search removes the field without affecting the title area.

## Accessibility and responsive behaviour

Sections use heading structure and list/grid links remain normal anchor elements. A skip link moves keyboard focus toward the main content. Links opening new tabs are labelled for assistive technology and use `rel="noopener noreferrer"`. Purtl has reduced-motion styles and visible keyboard focus indicators. Test any custom palette and CSS changes with a keyboard and a range of viewport widths.
