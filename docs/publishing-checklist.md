# Public-repository publishing checklist

Purtl's code and documentation can be published as a static open-source repository. Review these steps before making a fork or hosted portal public.

## Project identity and ownership

- [ ] Confirm the product name, repository URL and any trademark concerns independently.
- [ ] Review the [MIT licence](../LICENSE) and ensure the copyright notice accurately reflects the actual rights holders of your repository. Change the licence if necessary before distributing.
- [ ] Replace demonstration names, links and sample institutional references with the intended public sample.
- [ ] Provide a meaningful repository description, topics, social preview and issue-reporting guidance.

## Safety and privacy

- [ ] Ensure no API keys, access tokens, passwords or private data are present in Git history or YAML.
- [ ] Confirm links to private documents are intentional; URLs in a public YAML file can be read by anyone even if destination access is restricted.
- [ ] Check that any external fonts, libraries or third-party media are properly licensed.
- [ ] Decide whether pinned CDN libraries are acceptable or whether they should be hosted locally.

## Site quality

- [ ] Run automated tests and perform a manual desktop/mobile/keyboard review.
- [ ] Verify all links (including footer links) and anchor navigation.
- [ ] Exercise combinations of title-area, search and footer toggles.
- [ ] Review appearance with the selected primary/accent colours.
- [ ] Confirm page title, meta description and favicon match the identity you intend to publish.
- [ ] Confirm GitHub Pages or other static hosting has the correct relative paths and public access.

## Maintenance

- [ ] Maintain the [changelog](../CHANGELOG.md) when changes affect users.
- [ ] Keep [configuration reference](configuration.md) and example YAML files up to date.
- [ ] Document a reproducible update path and keep Git history for rollback.
- [ ] Consider a GitHub security policy and issue templates if the project attracts outside contributors.

Return to the [documentation index](README.md).
