# Purtl

**A small, YAML-driven portal for curated links, resources and tools.**

Purtl turns a single configuration file into a responsive, searchable resource portal. It is suitable for teaching teams, studios, staff directories, research groups or personal collections. Its example content is about teaching; the application itself is not course-specific.

No CMS, database, sign-in, JavaScript framework or build step is required.

## Features

- **YAML-managed content:** portal title, description, links, notes, sections and their order live in `portal.yaml`.
- **Two section layouts:** choose `layout: list` or `layout: grid` independently for each section.
- **Quick Access:** `pinned: true` adds a shortcut while keeping the original link in its section.
- **Optional title area and footer:** independently show or hide either region without changing the other; footer supports an editable text line and link collection.
- **Prominent header search:** a wide, responsive search field lives in the global header; press `/` to focus it. The title area can be shown or hidden independently.
- **Configurable identity:** an editable header title (`portal.header.title`, default `purtl`), two hex colours, Lucide icons and an optional term/semester label.
- **Static deployment:** works on GitHub Pages or any HTTP static server, including subdirectories.

## Quick start

1. Download or clone this repository and open the project directory.
2. Start a local server (Python 3 is an example):

   ```sh
   python3 -m http.server 8000
   ```

3. Open <http://localhost:8000/> in your browser.
4. Edit **`portal.yaml`**, then refresh the page. Replace the placeholder `example.org` links before publishing.

Do not open `index.html` using `file://`; browsers generally block loading the adjacent YAML file that way.

## A minimal configuration

```yaml
portal:
  header:
    title: "My portal"
  title: "My resource portal"
  description: "Useful links, collected in one place."
  title_area:
    enabled: true
  footer:
    enabled: true
    text: "Maintained by the team."
    show_credit: true
    links:
      - title: "Contact"
        url: "mailto:hello@example.org"
      - title: "Documentation"
        url: "https://example.org/docs"

theme:
  primary: "#4f46e5"
  accent: "#0f766e"

quick_access:
  enabled: true
  title: "Quick access"

settings:
  search: true

sections:
  - id: essentials
    title: "Essentials"
    layout: list
    items:
      - type: link
        title: "Reference library"
        url: "https://example.org/"
        icon: "book-open"
        pinned: true
      - type: text
        content: "Resources are curated by the portal maintainer."

  - id: tools
    title: "Tools"
    layout: grid
    items:
      - type: link
        title: "Useful tool"
        url: "./tools/"
        icon: "wrench"
```

Set `portal.header.title: "My portal"` to customise the header label independently of the page title. If omitted or blank, the header displays **purtl.**

Set `portal.title_area.enabled: false` to hide the large title/description surface. Set `portal.footer.enabled: false` to hide the entire footer (including its links and credit). These switches are independent. Search stays in the global header regardless of the title-area setting, so disabling the title does not leave an empty search row or additional top gap.

## Documentation

Detailed guides are maintained in **[`docs/`](docs/README.md)**:

| Guide                                                | Covers                                                      |
| ---------------------------------------------------- | ----------------------------------------------------------- |
| [Getting started](docs/getting-started.md)           | Local setup, editing, and previewing example portals        |
| [Configuration reference](docs/configuration.md)     | Complete YAML fields, defaults, validation and footer links |
| [Layouts and content](docs/layouts-and-content.md)   | Lists, grids, text blocks, pinned links and search          |
| [Appearance and icons](docs/appearance-and-icons.md) | Primary/accent colours, Lucide, and CSS adjustments         |
| [Academic period](docs/academic-period.md)           | Manual or date-based term/semester labels                   |
| [Deployment](docs/deployment.md)                     | GitHub Pages, subdirectories and static hosting             |
| [Development](docs/development.md)                   | Architecture, testing, compatibility and contributing       |
| [Troubleshooting](docs/troubleshooting.md)           | Common configuration and browser issues                     |
| [Publishing checklist](docs/publishing-checklist.md) | Public-repository review, licensing and security            |

## Repository structure

```text
purtl/
├── index.html           # Static application shell
├── portal.yaml          # Your editable content and settings
├── assets/              # CSS, JavaScript, fallback parser and favicon
├── docs/                # User and developer documentation
├── examples/            # Alternative portal configurations
├── tests/               # Node.js smoke and configuration tests
├── README.md
├── CONTRIBUTING.md
├── CHANGELOG.md
└── LICENSE
```

## Tests

With Node.js installed, run:

```sh
node --test tests/smoke.test.js
```

Tests use the built-in Node test runner; `npm install` is not necessary.

## Dependencies and privacy

Purtl loads version-pinned browser scripts for [js-yaml](https://github.com/nodeca/js-yaml) (YAML parsing) and [Lucide](https://lucide.dev/) (icons) from jsDelivr. It includes a limited YAML fallback parser and icon placeholders when those resources are unavailable. Network access is recommended for full compatibility; see [Development](docs/development.md) for details.

Purtl has no built-in analytics, accounts or storage. **Anything in `portal.yaml` is public to visitors who can reach the site.** Do not place private credentials or unpublished staff/student information in the configuration. Links to restricted resources do not grant access to those resources.

## Contributing and licence

See [CONTRIBUTING.md](CONTRIBUTING.md) for development and pull-request guidance. Purtl is supplied under the [MIT License](LICENSE). Review the copyright attribution and sample content before publishing your own public fork.

Purtl v0.3.1. See [CHANGELOG.md](CHANGELOG.md) for changes.
