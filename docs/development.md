# Development

Plain JavaScript, Manifest V3, no build step and no dependencies.

## Run from source

1. Load the folder unpacked, see the [README](../README.md#install).
2. After a change: click the reload icon on the extension's card in `chrome://extensions`, then reload the Git tab.
   The popup footer shows the loaded version.

## Tests

```bash
npm test
```

Node 18 or newer, no install step. The tests cover `src/lib/eduide.js`: URL parsing for GitHub, GitLab and Gitea,
template selection, image detection, announced Git hosts and the launch URL. The pages and the content script have no
automated tests; use the [manual test plan](testing.md).

## Layout

```
manifest.json
icons/                   from EduIDE/EduIDE logo/edu-ide-hat.png
src/lib/eduide.js        installations, app ids, settings, launch URL; shared by every part, tested in Node
src/content/github.js    finds the Code menu, injects the item, reads repository details from the page
src/background.js        opens the launch tab for menu clicks
src/popup/               toolbar button: GitHub, GitLab and Gitea
src/options/             installation, language overrides, Git hosts, announced Git hosts, experimental gitRef
test/eduide.test.js      node:test
```

## How it finds things on GitHub

All details come from the page. The extension makes no GitHub API calls and, apart from the optional status read, no requests to EduIDE: it only opens a
tab. Its permissions are `storage` and `activeTab` (the toolbar popup reads the active tab's address), plus content-script access to `github.com`. The status request for announced Git hosts is the only network call, and it
needs the optional host permission described above.

| What | Where on the page |
|---|---|
| Code menu | `[data-component="AnchoredOverlay"] ul[aria-label="Repository actions"]`, watched by a `MutationObserver` |
| Item styling | cloned from "Open with GitHub Desktop", ids stripped |
| `owner/repo` | `meta[name="octolytics-dimension-repository_nwo"]`, else the URL path |
| Public or private | `meta[name="octolytics-dimension-repository_public"]` |
| Branch | the menu's "Download ZIP" link (`/archive/refs/heads/<branch>.zip`) |
| Language | first entry of the language bar (`a[href^="/<owner>/<repo>/search?l="]`), cached per tab |

The selectors avoid GitHub's hashed `prc-*` class names. If GitHub changes the menu, the item disappears and the
toolbar popup keeps working.

## The launch link

`https://<eduide>/?gitUri=https://<host>/<path>.git`, plus `appDef` when the language is known (GitHub only) and
`gitRef` when enabled in the options. The link never carries credentials; credentials in the tab's address are not
copied into it.

What the landing page does with it depends on its version:

- **EduIDE 3.x with Git accounts:** a link with `gitUri` and a missing or unknown `appDef` shows a template picker.
  A private repository asks the student to connect their Git account first.
- **Released 3.0 landing pages:** a link without `appDef` is not a launch link; the page shows its home.
- `gitRef` is parsed, but reaches a session only when the template lists `GIT_REF` in `injectableKeys`.

## Git hosts announced by the installation

The options page reads `gitProviders` from the installation's public `GET /api/v1/status` and caches the answer for
24 hours per EduIDE address in `chrome.storage.local`.

- Hosts from the network are untrusted: only bare lowercase hostnames and the types `github` and `gitlab` pass.
- Manual hosts win over announced ones, built-in hosts win over both.
- A failed request changes nothing; only the options page reports it. An answer without `gitProviders` (the feature
  is off) is stored as an empty list.
- The request is sent without credentials and needs the optional host permission of that one EduIDE origin.

## Local deployments

The **Local cluster** and **Local portal** options target two setups for testing without a shared installation. Their
scripts are not part of this repository yet.

- **Local cluster** (`https://eduide.localhost/`): a one-node kind cluster running the real operator, REST service and
  landing page from [EduIDE-Helm](https://github.com/EduIDE/EduIDE-Helm), with ephemeral sessions like TUM and no
  login. TLS comes from [mkcert](https://github.com/FiloSottile/mkcert), so run `mkcert -install` once and restart
  Chrome.
- **Local portal** (`http://localhost:3100/`): a small Node server that starts `ghcr.io/eduide/eduide/java-17:latest`
  in Docker with the same environment the landing page would give a session. Every language opens in Java 17.

Until [EduIDE/EduIDE-Cloud#147](https://github.com/EduIDE/EduIDE-Cloud/pull/147) is deployed, an ephemeral installation
reopens your first repository's session when you open a second one with the same image.

## CI and release

- `.github/workflows/ci.yml` runs on every pull request and on `main`: unit tests, the version check, and the
  packaged folder as an artifact of the run (kept 30 days, download needs a GitHub login).
- `.github/workflows/release.yml` is started by hand with a version. It needs that version in `manifest.json` and
  `package.json` and a `## [X.Y.Z]` section in `CHANGELOG.md`, then creates the GitHub Release `vX.Y.Z` with
  `open-in-eduide.zip` attached. The steps are in `.claude/skills/release/SKILL.md`.
- The store upload is manual, see [publishing.md](publishing.md).
