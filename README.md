# Benjamin Kettor Jr. · Portfolio

Built with Eleventy 3.1.8 and tested with Node 24.22.3. From a fresh clone, run:

```sh
npm ci
npm run build
npm start
```

Open http://localhost:8080/. Eleventy writes the finished site to `docs/`. Netlify reads the build command and publish directory from `netlify.toml`.

**Rebuild checks.** Changing the affiliation in [the shared footer](src/_includes/footer.njk) updated [Home](docs/index.html), [About](docs/about/index.html), and every project. The first build had two projects. Adding only the `portfolio-site` entry to [the collection](src/_data/projects.json) produced a third [index listing](docs/projects/index.html) and its own [detail page](docs/projects/portfolio-site/index.html). The corresponding site paths are `/`, `/about/`, `/projects/`, and `/projects/portfolio-site/`.

## Portfolio Walkthrough

1. **Can I tell whether Ben has built something relevant?** A potential client can start at Home, choose Projects → Esports Model Grader, and read what the tool measures and where the data is incomplete. “Check latest change” sits next to the repository link so the visitor can inspect an actual change before deciding whether to get in touch. Eleventy combines [the layout](src/_includes/layout.njk), [project data](src/_data/projects.json), and [detail template](src/detail.njk) into complete HTML. Only the live commit lookup and preferences need browser JavaScript, in [updates.js](src/assets/updates.js).

2. **Testing and recovery.** In a local Chromium preview the esports lookup displayed “Add files via upload” as a commit link and announced “Latest public change loaded.” Aborting a second GitHub request showed “Couldn’t check GitHub” and a Retry button. Restoring access and pressing Enter on Retry brought back the success message on the same page. The test forwarded successful requests to the actual GitHub endpoint. Without the component script, the HTML contains the complete case study, navigation, and a direct link to the commit history. These observations are from the local build; deployed verification is still pending.

3. **B — Why a 404 needs its own check.** A 404 is an HTTP response, so awaiting fetch can succeed even when no commit was found. In ProjectUpdates.refresh(), the response.ok check throws before parsing. Both this path and a network failure reach the same recovery message. The finally block clears the busy flag; otherwise Retry would appear to work but never start another request.

4. **A — If GitHub becomes unreliable.** I would store the last verified commit with a separate fetched-at timestamp under a per-repository key in updates.js. On failure I would show “Last checked [time]; live data unavailable,” alongside Retry. A commit date is not a freshness check: an old commit might still be the newest one. Caching helps repeat visitors but can preserve stale data. I would test failure with and without a cached result, corrupt storage, and a successful retry that replaces the saved result and timestamp.

5. **Maintainability review.** The reviewer noticed that the detailed attribute already controls visibility, but setup called a browser lifecycle callback as if it were an ordinary helper. I adopted the suggested syncDetailsVisibility() method: both callbacks now delegate to it. One extra method is worth having a clear name for the operation. I checked the initially collapsed state, expanded with Enter, reloaded to restore the preference, and collapsed again. The [prompt and original excerpt](evidence/review.md) show the code before the change.

![AI code review response on synchronizing commit detail visibility](evidence/review.png)
