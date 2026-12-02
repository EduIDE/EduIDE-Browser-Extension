---
name: release
description: Release the Open in EduIDE browser extension. Use when asked to release, cut a release, publish a new version or ship the extension. Bumps the version, writes CHANGELOG.md, opens the release pull request and runs release.yml.
---

# Releasing the browser extension

A release is two steps with a human in between. Nothing releases on push to `main`.

1. **Release pull request.**
   - Pick the version `X.Y.Z` from the entries under `## [Unreleased]` in `CHANGELOG.md`. A browser accepts numbers
     only, so there are no `-rc` versions.
   - Set `version` in `manifest.json` and `package.json` (CI fails when they differ).
   - Move the unreleased entries under `## [X.Y.Z] - YYYY-MM-DD` and leave `## [Unreleased]` empty.
   - Run `npm test` and the manual test plan in `docs/testing.md` with the folder loaded unpacked.
   - Open the pull request and wait for a human to merge it. Never merge it yourself without being told to.
2. **After the merge**, and only when asked to release: `gh workflow run release.yml -f version=X.Y.Z`. It tests,
   packages, drafts the GitHub Release from the CHANGELOG section, attaches `open-in-eduide.zip` and publishes, which
   creates the tag `vX.Y.Z`.

Check: `gh release view vX.Y.Z` lists `open-in-eduide.zip`, and
`https://github.com/EduIDE/EduIDE-Browser-Extension/releases/latest/download/open-in-eduide.zip` downloads it.

A failed run leaves a draft release and no tag. Fix the cause, delete the draft, run again.

The Chrome Web Store is not part of the workflow: see `docs/publishing.md`.
