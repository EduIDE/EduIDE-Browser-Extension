# Publishing

Today the extension is installed from source in developer mode. This page lists what is needed so that students
install it with one click. Nothing here is set up yet.

## Chrome Web Store (covers Chrome, and Edge with "Allow extensions from other stores")

1. A Chrome Web Store developer account for the group (one-time registration fee, 5 USD), under a shared address
   and not a personal one. A verified publisher (the domain) is shown on the listing.
2. `npm run zip` and upload `open-in-eduide.zip`.
3. The listing: short and long description, at least one screenshot (1280x800), the 128 px icon (in `icons/`),
   category "Developer Tools" or "Education".
4. The privacy form:
   - Single purpose: open the repository of the current page in EduIDE.
   - A justification per permission; the texts are in the [README](../README.md#permissions-and-privacy).
   - Data use: the extension collects nothing and sends nothing to its publisher.
   - A link to a privacy statement. The README section is enough when it is reachable under a stable address.
5. Visibility: **Public**, or **Unlisted** (only with the link) while it is experimental.
6. Review by Google. The optional access to all sites (`optional_host_permissions`) is a broad permission and may
   lengthen the review; the justification is that the EduIDE address is chosen by the user.

Updates: raise the version, upload the new zip, wait for the review. Browsers update by themselves.

## Edge Add-ons

A free Partner Center account. The same zip and the same texts. Optional, since Edge installs from the Chrome Web
Store.

## Managed computers (lab rooms)

With the store listing, an administrator installs the extension for all users with the browser policy
`ExtensionInstallForcelist` (Chrome and Edge), and no click is needed.

## Firefox and Safari

Not supported. Firefox needs a `browser_specific_settings.gecko.id` in the manifest and a background script in
place of the service worker, then a listing on addons.mozilla.org. Safari needs an Xcode wrapper and an Apple
developer account.

## Until then

Attach `open-in-eduide.zip` to a GitHub release. Students unpack it and load it as described in the README. Developer
mode stays necessary, and there are no automatic updates.
