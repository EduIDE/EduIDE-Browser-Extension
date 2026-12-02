# Manual test plan

Run `npm test` first. Then load the extension unpacked (see the [README](../README.md#install-from-source)) and go through the list.

Suggested public repositories, all small enough to clone quickly:

| Repository | GitHub language | Preselected image (TUM) |
|---|---|---|
| `spring-guides/gs-rest-service` | Java | `java-17-latest` |
| `pallets/itsdangerous` | Python | `python-latest` |
| `rust-lang/rustlings` | Rust | `rust-latest` |
| `sindresorhus/slugify` | JavaScript | `javascript-latest` |
| `octocat/Hello-World` | none | none, the landing page asks |

### 1. The menu item

Open `https://github.com/spring-guides/gs-rest-service` → **<> Code**.

- [ ] "Open in EduIDE" (orange mortarboard) sits between "Open in GitHub Copilot app" and "Open with GitHub Desktop".
- [ ] It matches the other items in light and dark theme (GitHub settings → Appearance).
- [ ] Closing and reopening the menu shows exactly one item.
- [ ] Go to **Issues**, back to **Code**, open the menu again: still exactly one item. (GitHub navigates without page
  loads; this checks the observer.)
- [ ] Keyboard: focus "Open in GitHub Copilot app", press **Tab**, and focus is on "Open in EduIDE". **Enter** opens it.

### 2. Launch on TUM

Click **Open in EduIDE**.

- [ ] A new tab opens right next to the GitHub tab, at
  `https://eduide.artemis.cit.tum.de/?appDef=java-17-latest&gitUri=https%3A%2F%2Fgithub.com%2Fspring-guides%2Fgs-rest-service.git`.
- [ ] The menu closes.
- [ ] **Before each repository on TUM:** make sure no earlier test session with the same image is still running (see
  Troubleshooting, "repository from an earlier test").
- [ ] Log in with Keycloak. You return to the landing page with the URL parameters still in place.
- [ ] **Expected today:** the landing page shows the language picker instead of starting at once. It starts
  automatically only for Artemis links, which carry an `artemisToken`. Pick **Java 17**. (A proposed landing-page
  change replaces this with a one-click confirmation.)
- [ ] The IDE opens. Within a few seconds the Explorer shows the repository at the workspace root, and
  `git remote -v` in the terminal shows `https://github.com/spring-guides/gs-rest-service.git`.
- [ ] Note that TUM sessions are ephemeral: unpushed changes are gone after the session ends.

Repeat with one or two of the other repositories. `octocat/Hello-World` has no language, so its link carries no
`appDef`.

### 3. Private repositories

Open a private repository you have access to → **<> Code**.

- [ ] The item is active and shows a small padlock after the label. Its tooltip says "Private repository: EduIDE asks
  you to connect your Git account to open it".
- [ ] The popup shows the same sentence and its button works.
- [ ] The launch URL carries no credentials.
- [ ] On an EduIDE with Git accounts: the landing page asks to connect the account, then starts the session with the
  repository cloned. On an EduIDE without Git accounts the session starts and the clone fails.

### 4. Toolbar popup

On any page of a repository, click the toolbar icon.

- [ ] It lists repository, language, image, branch and installation, and opens the same URL as the menu item.
- [ ] Switching the **EduIDE** drop-down updates image and launch URL at once, and the Code menu item uses the new
  choice on its next click.
- [ ] **Launch URL** shows the exact link.
- [ ] On a page that is no repository (or a host that is not configured) it asks you to open one.
- [ ] On `https://gitlab.com/gitlab-org/gitlab/-/tree/master` and a `codeberg.org/forgejo/forgejo` page it shows the
  repository and branch, with the language unknown, and the launch URL carries a `.git` `gitUri` for that host.
- [ ] On a subfolder page (`/tree/main/complete`) the language is still known if you visited the repository root in
  this tab first. Without that it says "unknown", and the landing page asks for the language.

### 5. Branches

Switch the branch picker to a non-default branch and open the Code menu, then the popup.

- [ ] The popup shows that branch and says the default branch is cloned. That is today's behaviour: Scorpio has no
  branch support.
- [ ] With **Options → Experimental → Send the selected branch as gitRef** enabled, the launch URL also carries
  `gitRef=<branch>`. The landing page ignores it until it and Scorpio support a branch.

### 6. Settings

- [ ] **Bonn** preselects only JavaScript/TypeScript. A Java repository's link carries no `appDef`, so Bonn does not
  show "Invalid default selection value".
- [ ] Overrides: `{ "Kotlin": "", "Go": "java-17-latest" }` updates the table below the text box. Invalid JSON shows an
  error and is not saved.
- [ ] **Custom** refuses to save without an http(s) address.
- [ ] **Detect images** on TUM asks for permission to read `eduide.artemis.cit.tum.de`, then lists its apps and shows
  "Using the images detected on …". **Use the built-in list** returns to the built-in mapping.
- [ ] After removing and re-adding the extension, the settings page opens by itself.

### 7. A local EduIDE

See [Local deployments](development.md#local-deployments). With **Local cluster** selected, open
[`spethso/EduIDE-GitHub-Extension-Test`](https://github.com/spethso/EduIDE-GitHub-Extension-Test) →
**Open in EduIDE** → pick **Java 17** on the landing page. The IDE opens with the repository cloned.

### 8. Git hosts announced by the installation

Select an EduIDE with Git accounts in the options.

- [ ] Chrome asks once for access to that EduIDE site. **Git hosts from the installation** then lists display name,
  host and type, with the time of the last refresh.
- [ ] After that (the popup never asks for access itself): on a repository page of an announced self-hosted GitLab the
  toolbar popup shows the repository.
- [ ] A host entered under **Git hosts** with another type wins over the announced one.
- [ ] With the site access denied, or on an EduIDE without Git accounts, the options page reports it and everything
  else works as before.
