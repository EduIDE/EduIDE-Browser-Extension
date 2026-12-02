# Chrome Web Store listing

Everything to paste into the Developer Dashboard for the first submission. Upload `open-in-eduide.zip` from the
latest GitHub release.

## Store listing

| Field | Value |
|---|---|
| Name | Open in EduIDE (from the manifest) |
| Summary | from the manifest `description` (110 characters, limit 132) |
| Category | Developer Tools |
| Language | English |
| Homepage URL | https://github.com/EduIDE/EduIDE-Browser-Extension |
| Support URL | https://github.com/EduIDE/EduIDE-Browser-Extension/issues |
| Privacy policy URL | https://github.com/EduIDE/EduIDE-Browser-Extension/blob/main/PRIVACY.md |
| Visibility | Unlisted while experimental, Public later |
| Store icon | `icons/icon-128.png` |

### Description

```text
Open the Git repository you are looking at in EduIDE, the online IDE for programming education.

- On GitHub, "Open in EduIDE" appears in the Code menu of every repository.
- On GitHub, GitLab and Gitea/Forgejo, the toolbar button opens the repository of the current tab.
- EduIDE starts a session with the repository cloned and a matching template (Java, C, Python, JavaScript and more) preselected.
- Private repositories work when your EduIDE supports Git accounts: EduIDE asks you to connect your account. The link never contains passwords or tokens.

Choose your EduIDE in the settings: the TUM installation, the demo installation, or the address of your own.

The extension collects no data. It reads the repository name, branch and language from the page, and opens a new tab.

Experimental. Source code and documentation: https://github.com/EduIDE/EduIDE-Browser-Extension
```

### Screenshots (1280x800 or 640x400, at least one, at most five)

Take them with the released zip loaded, the browser window at 1280x800:

1. A GitHub repository with the **<> Code** menu open and **Open in EduIDE** visible.
2. The toolbar popup on a repository page (repository, language, template, EduIDE).
3. The settings page with the installation choice.
4. The EduIDE landing page after the click, with the repository in the start dialog.

## Privacy practices

### Single purpose

```text
Opens the Git repository shown in the current tab in an EduIDE online IDE session.
```

### Permission justifications

| Permission | Justification |
|---|---|
| `storage` | Stores the user's settings (which EduIDE to open, language to template overrides, extra Git hosts) and a cached list of Git hosts. Nothing else is stored. |
| `activeTab` | When the user clicks the toolbar button, the extension reads the address of the current tab to find the repository (host, owner, name, branch). It reads no page content through this permission. |
| Host permission `https://github.com/*` (content script) | Adds the "Open in EduIDE" item to GitHub's Code menu and reads the repository name, visibility, branch and main language from the page to build the link. |
| Optional host permissions `https://*/*`, `http://*/*` | The user chooses the address of their EduIDE installation, which can be any host, so it cannot be listed in advance. Access is requested at runtime for that one origin only, when the user asks the extension to read the installation's public configuration (templates, Git hosts). Nothing is requested at install time. |
| Remote code | None. All code is in the package. |

### Data usage

- Does the extension collect or use any of the listed data types: **no** (leave every box unchecked).
- Certify all three statements: no sale of data, no use for purposes unrelated to the single purpose, no use for
  creditworthiness or lending.

## After the first submission

Note the extension id from the dashboard. With it and API credentials as repository secrets, `release.yml` can upload
later versions by itself, see [publishing.md](publishing.md).
