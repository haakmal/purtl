# Troubleshooting

## The page says it cannot load the portal

Start a local static server instead of opening `index.html` via `file://`. Make sure `portal.yaml` is beside `index.html`. In your browser's Network panel, check that `portal.yaml` returns HTTP 200 with YAML content, not a 404 page or an authentication redirect.

## The page loads but shows a configuration warning

Purtl skips invalid resources and displays warnings at the top. Common causes include missing link titles, malformed or unsafe URLs, duplicate section IDs, or invalid theme colours. Inspect `portal.yaml` and the browser console. Invalid YAML syntax may stop the whole configuration from loading: check spacing, indentation and quote balancing.

## Links work locally but not on GitHub Pages

Use relative URLs such as `./guide/` for resources stored alongside your portal. `/guide/` points at the domain root and often fails for project pages published at `/repository-name/`. See [Deployment](deployment.md).

## Icons are missing or appear as placeholders

Lucide is loaded from a CDN. Check browser network access, CSP restrictions and the icon name against [Lucide](https://lucide.dev/icons/). Use kebab-case names such as `folder-open`, not `FolderOpen` or `folder_open`.

## Advanced YAML works online but not offline

The bundled YAML parser supports the example configurations, not every YAML feature. Full parsing uses js-yaml from the CDN. Avoid YAML anchors, custom tags and inline collections for offline reliability, or vendor js-yaml for a fully offline deployment.

## Title area is hidden but the search box is still visible

This is intentional. `portal.title_area.enabled: false` hides only the title, description and optional label. The search field is always in the global header when `settings.search: true`, independently of the title area. Set `settings.search: false` to hide it too.

## Footer is missing or has no links

Check the nesting:

```yaml
portal:
  footer:
    enabled: true
    text: "Footer copy"
    links:
      - title: "Contact"
        url: "mailto:hello@example.org"
```

`footer` belongs under `portal`, while `links` belongs under `footer`. The legacy `portal.footer: "Text"` form still works for text but cannot contain links. A footer set to `enabled: false` hides all its links and credit.

## The colour does not change

Put `theme` at the top YAML level, not under `portal`. Quote hex colours (e.g. `"#2563eb"`) to prevent YAML interpreting `#` as a comment. Refresh the browser after saving.

## Search is not finding footer or note text

Footer links and text notes are deliberately excluded from link search. Search matches links, their tags and section metadata. If a reference is important to search, consider including it as a normal resource link in a section.

## Still stuck?

Read the [Configuration reference](configuration.md), compare your file with `examples/teaching-resources.yaml`, run the [tests](development.md#tests), and include a minimal reproducible YAML example when opening an issue. Do not paste private links or sensitive information into public issue reports.
