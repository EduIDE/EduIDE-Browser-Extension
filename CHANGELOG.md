# Changelog

## [Unreleased]

## [0.1.0] - 2026-12-02

First release.

- The toolbar button opens GitLab and Gitea/Forgejo repositories; self-hosted servers are added under **Options → Git hosts** ([#2](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/2))
- The button works on the Git hosts an EduIDE installation announces, read from its public status page ([#3](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/3))
- Private repositories are no longer disabled; a padlock marks them, and the landing page asks to connect the Git account ([#1](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/1), [#5](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/5))
- The branch is read from older GitLab addresses without `/-/` ([#5](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/5))
- New README, development notes, manual test plan and publishing notes ([#5](https://github.com/EduIDE/EduIDE-Browser-Extension/pull/5))
- CI packages every change; a manual release workflow publishes the zip
