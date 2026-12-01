# Getting started

Purtl is a static site: all you need is a browser, an HTTP static-file server and a text editor. Editing portal content does not require Node.js, npm, a CMS or a build step.

## 1. Get the files

Download the source archive or clone the Git repository. Keep `index.html`, `portal.yaml` and the `assets/` folder together. `portal.yaml` must be adjacent to `index.html` because the client requests it by relative path.

## 2. Run a local server

From the project directory:

```sh
python3 -m http.server 8000
```

Visit <http://localhost:8000/>. Stop the server with **Ctrl+C**. If port 8000 is in use, use `python3 -m http.server 8001` and open port 8001 instead. VS Code Live Server is another option.

Opening the HTML with `file://` does not work reliably because browsers restrict `fetch()` of local files.

## 3. Edit the YAML

Open `portal.yaml` in an editor. Give the portal a title, optional description and groups of links. For example:

```yaml
portal:
  header:
    title: "My collection"
  title: "My collection"
  description: "A curated set of useful resources."
  title_area:
    enabled: true
  footer:
    enabled: true
    text: "A short attribution or explanation."
    links:
      - title: "Contact"
        url: "mailto:hello@example.org"

sections:
  - id: useful
    title: "Useful links"
    layout: list
    items:
      - type: link
        title: "Documentation"
        url: "https://example.org/"
        icon: "book-open"
        pinned: true
```

The `sections` array is required (it may be empty). Save the YAML and refresh the browser; Purtl does not automatically watch files for changes.

## 4. Try the alternative examples

The repository includes `examples/teaching-resources.yaml` and `examples/studio-resources.yaml`. The latter demonstrates **a hidden title area with search and footer still enabled**. Make a backup of your edited file before switching examples:

```sh
cp portal.yaml portal.backup.yaml
cp examples/studio-resources.yaml portal.yaml
```

Restore with `mv portal.backup.yaml portal.yaml`. On Windows, copy the file using your file manager instead of those shell commands.

## 5. Next changes

- Change section `layout` to `grid` or `list`.
- Mark links with `pinned: true` to include them in Quick Access.
- Set `portal.header.title` to rename the header wordmark without changing the title panel.
- Set `portal.title_area.enabled` and `portal.footer.enabled` independently.
- Add `portal.footer.links` for discreet footer navigation.
- Change `theme.primary` and `theme.accent` to other hexadecimal colours.
- Read the [full configuration reference](configuration.md) before adding advanced settings.

## 6. Before sharing

Replace the example URLs, confirm link destinations, remove private text, and verify the design at desktop and mobile widths. The YAML file is served publicly alongside the HTML. See [Deployment](deployment.md) and the [publishing checklist](publishing-checklist.md).
