# Open in EduIDE

A browser extension that opens the Git repository you are looking at in an [EduIDE](https://github.com/EduIDE)
session.

- On **GitHub** it adds **Open in EduIDE** to the **<> Code** menu.
- On **GitHub, GitLab and Gitea/Forgejo** the toolbar button opens the repository of the current tab.
- **Private repositories** work on an EduIDE with Git accounts: the landing page asks you to connect your Git account.
  The link never carries credentials.

Status: experimental. Chrome and Edge 116 or newer. Not in the Chrome Web Store yet, see
[docs/publishing.md](docs/publishing.md).

## Install

1. Download [open-in-eduide.zip](https://github.com/EduIDE/EduIDE-Browser-Extension/releases/latest/download/open-in-eduide.zip)
   from the latest release and unpack it. Keep the folder: the browser loads the extension from there.
2. Open `chrome://extensions` (Edge: `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. **Load unpacked** → select the unpacked folder (the one that contains `manifest.json`).
5. Pin the extension (puzzle icon → pin "Open in EduIDE").
6. Reload any GitHub tab that was already open.

The settings page opens by itself after the install. Choose your EduIDE there.

To update, download the new zip, unpack it over the old folder and click the reload icon on the extension's card.
To run from source, load a clone of this repository the same way.

## Use

1. Open a repository on GitHub and click **<> Code → Open in EduIDE**. On GitLab and Gitea, or anywhere on GitHub,
   click the toolbar button and then **Open**.
2. A new tab opens the EduIDE landing page. Log in.
3. Pick a template if the page asks, and start. The session opens with the repository cloned.

A padlock after the menu item marks a private repository.

## Choosing the EduIDE

The settings page opens by itself after a fresh install, so the first decision is which EduIDE to open. Later:
right-click the toolbar icon → **Options**, or the **Settings** link in the popup. The popup also has an **EduIDE**
drop-down for switching quickly.

| Option | Address | Images preselected |
|---|---|---|
| TUM (default) | `eduide.artemis.cit.tum.de` | Java, Kotlin, C, C++, JavaScript, TypeScript, Python, Rust, OCaml |
| TUM staging | `staging.eduide.student.k8s.aet.cit.tum.de` | as TUM |
| Bonn | `bonn.eduide.aet.cit.tum.de` | JavaScript, TypeScript |
| Mannheim | `mannheim.eduide.aet.cit.tum.de` | none |
| Local cluster | `eduide.localhost` | Java, Kotlin. A local kind deployment of EduIDE Cloud (see [development](docs/development.md#local-deployments)) |
| Local portal | `localhost:3100` | Java, Kotlin. A Docker stand-in for the landing page (see [development](docs/development.md#local-deployments)) |
| Custom | any address you enter | only your overrides, until you detect them |

**Detect images** reads the selected installation's `/config.js` and builds the language → image list from the apps it
really offers. Chrome asks once for permission to read that site, which is why the extension has
`optional_host_permissions` and no host access by default. The detected list replaces the built-in one for that
address; **Use the built-in list** undoes it. Overrides apply on top of either.

## Supported hosts

| Host | Type | Opens from |
|---|---|---|
| `github.com` | GitHub | the Code menu and the toolbar button |
| `gitlab.com` | GitLab | the toolbar button |
| `codeberg.org` | Gitea | the toolbar button |

The Code menu item exists on GitHub only. On GitLab and Gitea, click the toolbar button on a repository page: the
popup reads the repository from the tab's address (the `activeTab` permission, granted by that click), so no language
is known and the landing page asks for it.

- **GitLab:** the project is the path before `/-/`, subgroups included (`group/sub/repo`). The branch comes from
  `/-/tree/<ref>` or `/-/blob/<ref>/...`. Pages such as `/users`, `/explore`, `/dashboard` and `/groups` are skipped.
- **Gitea and Forgejo:** `/<owner>/<repo>`; the branch, tag or commit comes from `/src/branch/<ref>`,
  `/src/tag/<ref>` or `/src/commit/<sha>`.

To add a self-hosted server, open **Options → Git hosts** and add one line per server, `git.example.org gitlab` or
`code.example.org gitea` (Forgejo is `gitea`). A server on a port other than 443 is `git.example.org:8443 gitlab`.
The EduIDE installation must also list the host in its `allowedHosts`, or the landing page refuses the link.

### Hosts announced by the installation

An EduIDE with Git accounts publishes the Git hosts it can connect. The extension reads that list for the selected
EduIDE, so its button also works on those hosts, for example a self-hosted GitLab, without manual setup.
**Options → Git hosts from the installation** shows the list and a **Refresh** button. Manual hosts win over announced
ones.

## Permissions and privacy

The extension collects no data and sends nothing to its publisher. It never handles passwords or tokens.

| Permission | Why |
|---|---|
| `storage` | Keeps your settings and the cached list of Git hosts in the browser |
| `activeTab` | Reads the address of the current tab when you click the toolbar button, to find the repository |
| Content script on `github.com` | Adds the menu item and reads repository name, visibility, branch and language from the page |
| Optional access to your EduIDE site | Asked once per EduIDE, only when you use **Detect images** or the announced Git hosts. Reads the public `/config.js` and `/api/v1/status` of that site, without cookies |

It makes no GitHub API calls. Apart from the two optional reads above, it only opens a tab.

## Troubleshooting

| Symptom | Cause |
|---|---|
| No item in the Code menu | The tab was open before the extension was installed or reloaded. Reload the tab. If it is still missing, GitHub changed its markup; use the popup |
| Alert "was updated. Reload this page" | The extension was reloaded while the tab stayed open |
| Opens the wrong EduIDE, or "does not know the EduIDE …" | The files changed on disk but the extension was not reloaded. Chrome reads the popup and settings pages afresh, so they offer the new choice, while the background worker that opens the tab still runs the old code. Click reload on the extension's card in `chrome://extensions`, then reload the GitHub tab. The popup footer shows the loaded version |
| Landing page: "Invalid default selection value" | The `appDef` does not exist on that installation. Fix the override, or choose the right installation |

## Known limitations

- **Experimental.** GitHub can change its Code menu at any time; then the menu item disappears and the toolbar button
  keeps working.
- **Private repositories need an EduIDE with Git accounts.** On other installations the clone fails.
- **Links without a template** (GitLab, Gitea, GitHub repositories in an unmapped language) need a landing page that
  asks for the template. Released 3.0 landing pages show only their home page for them.
- **Detect images** reads `/config.js`. EduIDE 3.x landing pages serve `/config.json` instead, so detection fails
  there; use the built-in list or overrides.
- **The default branch is cloned.** The experimental `gitRef` option only prepares for branch support.
- **Branch names with a slash** on GitLab and Gitea are cut at the slash, and a GitLab group page outside `/groups`
  looks like a project.
- **The built-in template lists** were last checked on 22 Oct 2026.
- Firefox and Safari are not supported.

## More

- [docs/development.md](docs/development.md): layout, tests, how the extension reads GitHub, the launch link, release.
- [docs/testing.md](docs/testing.md): the manual test plan.
- [docs/publishing.md](docs/publishing.md): what is needed for a one-click install.

License: [MIT](LICENSE).
