# Local build baseline

For [issue #46](https://github.com/FlashGooden/portfolio-v2/issues/46), the starting point was `FlashGooden/portfolio-v2` on `master` at [8e1e4ad](https://github.com/FlashGooden/portfolio-v2/commit/8e1e4ad). The [setup instructions](../README.md#start-from-a-clean-checkout) use Node 22.24.0 with npm 10.9.9. This [Node LTS line](https://nodejs.org/en/about/previous-releases) meets [Gatsby 5’s Node requirement](https://www.gatsbyjs.com/docs/reference/release-notes/migrating-from-v4-to-v5/) and installs the existing lockfile.

## Verified locally

- On macOS arm64, `npm ci` preserved the lockfile in a fresh checkout. `npm test` passed the script type check, production build and all three tests. No application environment variables or cached Gatsby output were needed.
- In the served production site, the homepage completed its animation and the archive link opened `/archive/` with four projects. Gatsby development mode also returned HTTP 200 for both routes.
- The runtime check exited with status 1 on Node 20.19.0 with npm 10.8.2 and with npm missing. Smoke tests rejected an occupied port and reported HTTP 404 when the generated archive was temporarily removed. After `npm run clean`, smoke verification reported the missing build.

## Blockers and warnings

No production build blocker reproduced with the pinned pair. An existing installation still had Gatsby 2.19.7. Use `npm ci` in a clean checkout if `npm ls gatsby --depth=0` differs from the manifest.

- npm warned about the experimental React peer requested by Gatsby’s `react-server-dom-webpack`. The install succeeded without `--force` or `--legacy-peer-deps`.
- Gatsby converted legacy GraphQL sort/group syntax and substituted placeholders for unsupported `tracedSVG`. It also warned about legacy image resolvers, React Helmet, Babel and Browserslist. Development reported 22 lint warnings.
- Git ignores `node_modules/`, `.cache/`, `public/`, local Netlify state and environment files. The separate tracked `public copy2/` contains historical starter output. Leave it out of the publish path and review its removal separately.

## Follow-ups

- [Dependency and release review #53](https://github.com/FlashGooden/portfolio-v2/issues/53) — Triage the clean install’s npm audit snapshot (11 low, 38 moderate, 75 high, 5 critical). Recheck affected paths and review compatible fixes separately. The counts can change as advisories change.
- [Netlify verification #53](https://github.com/FlashGooden/portfolio-v2/issues/53) — There is no checked-in `netlify.toml`. The hosted branch, base directory, effective Node/npm versions, build command and publish directory remain unverified. Compare the build log with the local pair and check for `NODE_VERSION` or `NPM_VERSION` overrides before releasing. A root `.nvmrc` can change the build runtime when merged.
- [Linting #49](https://github.com/FlashGooden/portfolio-v2/issues/49) and [browser coverage #51](https://github.com/FlashGooden/portfolio-v2/issues/51) — Resolve existing warnings and automate the browser check after hydration. Keep GraphQL and image migrations independently reviewable.
