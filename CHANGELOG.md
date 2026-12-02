# Changelog

## [Unreleased]

## [0.2.0] - 2026-12-02

- The built-in installations are TUM (`eduide.aet.cit.tum.de`), Demo (`demo.eduide.aet.cit.tum.de`) and Custom; the others are gone. Whoever had one of them selected is asked to choose again
- Language defaults use the template names of EduIDE 3.x (`java-17-standalone` and so on)
- The settings page shows only the installation; the rest moved into a closed **Advanced** block
- Privacy statement and the texts for the Chrome Web Store listing

## [0.1.0] - 2026-12-02

First release.

- The toolbar button opens GitLab and Gitea/Forgejo repositories; self-hosted servers are added under **Options → Git hosts** ([#2](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/2))
- The button works on the Git hosts an EduIDE installation announces, read from its public status page ([#3](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/3))
- Private repositories are no longer disabled; a padlock marks them, and the landing page asks to connect the Git account ([#1](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/1), [#5](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/5))
- The branch is read from older GitLab addresses without `/-/` ([#5](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/5))
- New README, development notes, manual test plan and publishing notes ([#5](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/5))
- CI packages every change; a manual release workflow publishes the zip
