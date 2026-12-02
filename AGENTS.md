# AGENTS.md - Open in EduIDE browser extension

Chrome extension that adds "Open in EduIDE" to GitHub's Code menu and opens the landing page of an installation with the repository and a matching template preselected.
The toolbar button also opens GitLab and Gitea/Forgejo repositories.
`README.md` is for users; `docs/development.md` has the layout and how the page is read, `docs/testing.md` the manual test plan, `docs/publishing.md` the store notes.

`CLAUDE.md` points to this file.

## Working here

Plain JavaScript, Manifest V3, no build step, no dependencies. Keep it that way: no bundler, no packages.

```bash
npm test        # node:test, Node 18+, covers src/lib/eduide.js
npm run zip     # open-in-eduide.zip: manifest.json, icons, src
```

- Logic that can be tested goes into `src/lib/eduide.js` (runs in Node and in the browser). The pages and the content script have no automated tests, so a change there needs the manual test plan.
- CI (`.github/workflows/ci.yml`) runs the tests, checks that `manifest.json` and `package.json` state the same version, and uploads the packaged folder as an artifact.
- Every user-visible change gets a line under `## [Unreleased]` in `CHANGELOG.md`.
- Releases are manual, see `.claude/skills/release/SKILL.md`. Do not bump the version in a feature pull request.

## Things that will catch you out

- **Permissions.** The manifest has `storage`, `activeTab` and a content script on `github.com` only. Access to an EduIDE site is an optional host permission asked once per origin from the options page. Do not add `host_permissions`; a broader manifest also means a longer store review.
- **No credentials, ever.** The launch link carries no tokens and no user info from the tab's address. Private repositories work because the landing page asks the student to connect a Git account.
- **Data from the network is untrusted.** Hosts from an installation's status page pass only as bare lowercase hostnames with a known type (`parseGitProviders`).
- **GitHub's markup changes.** Selectors avoid the hashed `prc-*` class names. When the Code menu changes, the item disappears and the toolbar button must keep working.
- **The popup never asks for a permission** and never waits for the installation when the host is already known.

## Terminology

Use the terms of the [EduIDE glossary](https://eduide.github.io/Docs/glossary) in code, UI texts, docs, values and comments, in exactly the meaning it gives.
Do not introduce synonyms (environment, instance, workspace, launch, lecturer, start page) for a term the glossary defines, and never write "frontend" or "backend".
When a new term is needed or a term changes, update the glossary in `EduIDE/Docs` first.
Most relevant here: template (the language choice maps to a template name, sent as the `appDef` URL parameter, which stays for Artemis), installation, landing page, session.
