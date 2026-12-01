# Deploying Purtl

Purtl is a static web application. Deployment means serving the repository files over HTTP(S). There is no build output folder: `index.html`, `portal.yaml` and `assets/` are the site.

## GitHub Pages (repository root)

1. Create a GitHub repository (for example `purtl`) and put the files from this folder at the repository root.
2. Commit and push them to the `main` branch.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, select **Deploy from a branch**, branch `main`, folder `/(root)`, then save.
5. Open the published URL GitHub provides. For a typical project repository, it resembles `https://USERNAME.github.io/purtl/`.

The `.nojekyll` file is included to keep GitHub Pages from applying Jekyll transformations to the static folder. Publishing may not be immediate; check the Pages status in GitHub if the URL is not ready.

You can publish a separate configured portal by copying the Purtl source into another repository and editing its `portal.yaml`.

## Publish under a subdirectory

The application requests resources relative to `index.html`. For example, it loads `assets/styles.css` and `portal.yaml`, not `/assets/styles.css` or `/portal.yaml`. This makes a project path such as `/tools/purtl/` work without extra configuration.

**Link paths inside your YAML matter:**

- `https://example.org/guide` — external and independent of host path.
- `./guide/` — resolves relative to the current portal folder.
- `../playground/` — resolves one folder above the portal.
- `/playground/` — resolves from the hostname root, **not** from your repository path; use with care.

Relative routes must actually exist on the host. Purtl does not route unknown links or create target pages.

## Other hosts

Any static host that serves `.yaml` files will work: traditional hosting, Netlify-style static deployment, S3-compatible public static hosting, or a local intranet HTTP server. Keep the directory structure intact. If a host blocks `.yaml` files, configure it to serve that extension (typically `application/yaml` or `text/plain` works for `fetch()`); do not rename the file unless you also update the URL in `assets/portal.js`.

Avoid hosting behind a system that returns a login HTML page with HTTP 200 for `portal.yaml`: Purtl would then display a YAML parsing error. Check the browser Network panel if this happens.

## Production checklist

Before publishing:

- Replace example links and contact addresses; test destinations and new-tab settings.
- Confirm `portal.yaml` contains only public material.
- Verify `title_area` and `footer` settings and check that footer links work.
- Test desktop, mobile, keyboard access and reduced motion where possible.
- Run `node --test tests/smoke.test.js` if Node.js is available.
- Review the [public release checklist](publishing-checklist.md), especially the licence and CDN dependency expectations.

## Updating and rollback

Use Git history for each change to configuration and code:

```sh
git status
git add portal.yaml
git commit -m "Refresh portal resources"
git push
```

For a problematic published change, identify the relevant commit with `git log --oneline`, then use `git revert <commit-sha>` and push the resulting commit. This preserves history and is safer for a shared public repository than rewriting published commits.
