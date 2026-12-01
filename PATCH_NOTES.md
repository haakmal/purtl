# Purtl v0.3.2 — Header identity overlay

Apply this overlay over an existing **v0.3.1** repository. This update only changes rendering, styles, tests and documentation. It **does not** include or overwrite `portal.yaml`.

To rename the label in the top-left header, add this optional mapping under your existing `portal:` block:

```yaml
portal:
  header:
    title: "My Portal"
```

The existing main panel `portal.title` is independent, and `portal.title_area.enabled` still controls only the large optional title area. Omitting `portal.header.title` defaults to `purtl.`.

Test with `node --test tests/smoke.test.js`, then preview using `python3 -m http.server 8000`. Check on both desktop and mobile widths.
