# Troy Gooden’s portfolio

Source for [troygood.dev](https://troygood.dev), built with Gatsby 5.8.1, React 18.2, JavaScript/JSX and styled-components 5.3.9.

## Start from a clean checkout

Use [FlashGooden/portfolio-v2](https://github.com/FlashGooden/portfolio-v2) on `master`. If you have multiple copies, check `git rev-parse --show-toplevel`, `git remote get-url origin` and `git status -sb` before editing. Use a new directory for a clean run. `npm ci` replaces its entire `node_modules/` directory.

The tested pair is **Node 22.24.0** (`.nvmrc`) and **npm 10.9.9** (bundled with that Node release and pinned in `package.json`). Use [nvm](https://github.com/nvm-sh/nvm) or install that pair directly and skip the two nvm commands.

```sh
git clone --branch master https://github.com/FlashGooden/portfolio-v2.git
cd portfolio-v2
nvm install
nvm use
node scripts/check-runtime.js && npm ci && npm test
```

No application environment variables, credentials or `.env` files are required. Gatsby sets `NODE_ENV` for each command. Keep local `.env*` files out of Git.

The runtime check works before installing dependencies. If `node` is missing, install the pinned release first. If the check reports a mismatch or missing npm, run `nvm use` in this shell and verify `node --version` and `npm --version`. If only npm differs, run `npm install -g npm@10.9.9`, because nvm does not reset npm for a Node version that is already installed. Install with dev dependencies enabled. Keep the version 2 lockfile and avoid peer overrides.

## Develop and verify

| Command                          | What it does                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run develop` or `npm start` | Start the development site at [localhost:8000](http://localhost:8000) with live reload.                                                     |
| `npm test`                       | Check the runtime, type-check the verification scripts, build the production site and run the smoke tests. Stops at the first failing step. |
| `npm run typecheck`              | Check the JavaScript in `scripts/` and `test/` with TypeScript, without emitting files.                                                     |
| `npm run build`                  | Generate the production site in `public/`.                                                                                                  |
| `npm run smoke`                  | Test the missing-npm case and the existing production build. Starts and stops Gatsby on `127.0.0.1:9046`.                                   |
| `npm run serve`                  | Preview the last build at [localhost:9000](http://localhost:9000). Stop with Ctrl+C.                                                        |
| `npm run clean`                  | Delete `.cache/`, `public/` and Gatsby’s build caches. Check for local work there first.                                                    |

Stop the development server before building in the same checkout. For a fresh rebuild, use a disposable checkout or run `npm run clean && npm test` once the generated directories are safe to remove.

The HTTP checks require a successful response and page-specific content on `/` and `/archive/`. The homepage initially serves an animation, so the checks also fetch its Gatsby page data. For a browser check, run `npm run serve`, wait for Troy’s name to appear, then follow **Archive of projects** and confirm the table has project rows. If port 9046 is occupied, free it before rerunning the tests.

## Check code quality

Run these checks for every PR. They work before a Gatsby build and leave the source files alone.

```sh
npm run lint
npm run format:check
node --test test/tooling.test.js
```

ESLint checks JavaScript correctness, React hooks and JSX accessibility. Warnings fail the command.
Prettier reports files that need formatting. The [tooling tests](test/tooling.test.js) run the commands
on valid and broken examples in temporary directories. Run `npm test` separately for types, the build
and HTTP smoke tests. Use a browser to check keyboard and touch behavior.

Both tools target JavaScript and JSX in the root, `src/`, `scripts/` and `test/`, including `.cjs` and
`.mjs`. Keep generated output, Markdown and JSON out of formatting changes.
Use `npx prettier --write src/components/menu.js` for one edited file.
`npm run format` rewrites **all** matching files. Review its diff before committing.
The [second PR for #49](https://github.com/FlashGooden/portfolio-v2/issues/49) handles the initial
formatting differences. Keep those changes separate from the tooling PR.

[Prettier](.prettierrc) uses single quotes in JavaScript, semicolons, trailing commas and a print
width of 100. It omits parentheses around simple arrow parameters and keeps a multiline JSX
opening tag's closing bracket on the last prop line.

### Maintain the Gatsby site

- Name React components in PascalCase. Keep styled-components local to the component that uses them.
  Reuse [theme tokens](src/styles/theme.js), [mixins](src/styles/mixins.js) and [breakpoints](src/styles/media.js).
  Use BEM names such as `.project-card__title` only when a new global selector is necessary.
- Keep hook exceptions specific to one line. Changing the dependencies in `Layout`, `Loader`, `Side`
  or `Jobs` can change scrolling, animation timing or keyboard focus. Revisit each exception when
  tests cover that interaction. An unused suppression fails lint.
- Gatsby runs its own linter during development. The [standalone config](eslint.config.mjs)
  accounts for classic JSX imports and the webpack globals in `Layout` and `Footer`.
  When moving to Next.js, keep the commands, shared rules and fixtures. Review file targets,
  remove Gatsby exceptions and add the [Next.js rules](https://nextjs.org/docs/app/api-reference/config/eslint#adding-to-existing-config).
  Choose the new design system's styling conventions during the rebuild.

## Where to make changes

- **Homepage** — `src/pages/index.js` queries Markdown under `content/` in the `hero`, `about`, `jobs`, `projects` and `contact` directories. Section components live in `src/components/sections/`.
- **Projects** — `src/pages/archive.js` builds `/archive/`. Both lists exclude projects with `showInProjects: false`. Individual projects link out to repositories or external sites.
- **Writing** — `content/posts/` feeds `/pensieve/` and `/pensieve/tags/`. Gatsby creates no individual post pages. The missing-page component is `src/pages/404.js`.
- **Presentation** — `src/components/layout.js` wraps pages. `src/styles/theme.js`, `GlobalStyle.js` and component-level styled-components control appearance.
- **Configuration** — `src/config/index.js` holds metadata and navigation. `gatsby-config.js` wires plugins and sources, `gatsby-node.js` defines import aliases, and `static/` contains files copied unchanged.

## Build and deployment

The repository’s build command is `npm run build` and the publish directory is `public/`. Local verification does not deploy. Netlify [reads the Node pin from the base directory](https://docs.netlify.com/build/configure-builds/manage-dependencies/). Check hosted settings before release. See the [build baseline and follow-ups](docs/build-baseline.md) for verification results and known warnings.

Based on [Brittany Chiang’s portfolio](https://brittanychiang.com/). See [LICENSE](LICENSE).
