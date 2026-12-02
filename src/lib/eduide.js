// Shared, DOM-free logic: installations, settings, and the launch URL.
//
// Loaded as a classic script everywhere (content script, service worker via importScripts, popup, options), so it
// publishes itself on globalThis. Node's test runner loads it through module.exports.
(function (root) {
    'use strict';

    // App ids are a contract with each installation's chart values (`appDefinitions.apps.<id>`). The landing page
    // rejects an `appDef` it does not offer with "Invalid default selection value", so a language is mapped only to an
    // app that installation actually has. Checked against each installation's live /config.js on 22 Oct 2026.
    const TUM_APPS = {
        Java: 'java-17-latest',
        Kotlin: 'java-17-latest',
        C: 'c-latest',
        'C++': 'c-latest',
        JavaScript: 'javascript-latest',
        TypeScript: 'javascript-latest',
        Python: 'python-latest',
        Rust: 'rust-latest',
        OCaml: 'ocaml-latest'
    };

    const INSTALLATIONS = {
        tum: {
            label: 'TUM',
            url: 'https://eduide.artemis.cit.tum.de/',
            apps: TUM_APPS,
            note: 'Sessions are ephemeral: changes are lost when the session ends unless you push them.'
        },
        staging: {
            label: 'TUM staging',
            url: 'https://staging.eduide.student.k8s.aet.cit.tum.de/',
            apps: TUM_APPS,
            note: 'Sessions are ephemeral.'
        },
        bonn: {
            label: 'Bonn',
            url: 'https://bonn.eduide.aet.cit.tum.de/',
            apps: { JavaScript: 'javascript-latest', TypeScript: 'javascript-latest' },
            note: 'Offers JavaScript only.'
        },
        mannheim: {
            label: 'Mannheim',
            url: 'https://mannheim.eduide.aet.cit.tum.de/',
            apps: {},
            note: 'Its Java 25 image ships without Scorpio, so the repository is not cloned automatically.'
        },
        cluster: {
            label: 'Local cluster',
            url: 'https://eduide.localhost/',
            apps: { Java: 'java-17-latest', Kotlin: 'java-17-latest' },
            note: 'The kind cluster from local-eduide-cloud (./up.sh). Ephemeral sessions, like TUM, without a login.'
        },
        local: {
            label: 'Local portal',
            url: 'http://localhost:3100/',
            apps: { Java: 'java-17-latest', Kotlin: 'java-17-latest' },
            note: 'Needs local-eduide-portal (node server.mjs) and Docker. Unknown languages fall back to Java 17.'
        },
        custom: {
            label: 'Custom',
            url: '',
            apps: {},
            note: 'Use Detect images or overrides to preselect languages.'
        }
    };

    const DEFAULT_SETTINGS = {
        installation: 'tum',
        customUrl: '',
        // language -> appDef; an empty string removes a default mapping, so the landing page asks instead.
        overrides: {},
        // landing page URL -> { apps, detectedAt }, read from that installation's /config.js. Replaces the built-in
        // mapping for that address.
        detected: {},
        // The 3.0 landing page reads gitRef but drops it: no template lists GIT_REF yet. Sent only to prepare for that.
        sendRef: false,
        // Self-hosted GitLab and Gitea servers: host -> 'gitlab' | 'gitea'. Added to DEFAULT_HOSTS.
        hosts: {}
    };

    const DEFAULT_HOSTS = { 'github.com': 'github', 'gitlab.com': 'gitlab', 'codeberg.org': 'gitea' };

    // An app's label on the landing page (its chart `landingPage.label`) -> the GitHub languages it serves.
    const LANGUAGES_BY_LABEL = [
        [/^java\b/i, ['Java', 'Kotlin']],
        [/^c$/i, ['C', 'C++']],
        [/^javascript\b/i, ['JavaScript', 'TypeScript']],
        [/^python\b/i, ['Python']],
        [/^rust\b/i, ['Rust']],
        [/^ocaml\b/i, ['OCaml']],
        [/^haskell\b/i, ['Haskell']],
        [/^swift\b/i, ['Swift']]
    ];

    // First path segments that are GitHub pages, not repository owners.
    const RESERVED_OWNERS = new Set([
        'about', 'account', 'apps', 'codespaces', 'collections', 'contact', 'customer-stories', 'dashboard',
        'enterprise', 'explore', 'features', 'issues', 'join', 'login', 'logout', 'marketplace', 'new',
        'notifications', 'orgs', 'organizations', 'pricing', 'pulls', 'readme', 'search', 'security', 'sessions',
        'settings', 'site', 'sponsors', 'stars', 'topics', 'trending', 'users', 'watching'
    ]);

    // First path segments that are GitLab or Gitea pages, not namespaces. Best effort, like RESERVED_OWNERS.
    const RESERVED_GITLAB = new Set(['-', 'admin', 'api', 'dashboard', 'explore', 'groups', 'help', 'oauth', 'profile', 'projects', 'search', 'snippets', 'users']);
    const RESERVED_GITEA = new Set(['-', 'admin', 'api', 'assets', 'attachments', 'avatars', 'explore', 'issues', 'milestones', 'notifications', 'org', 'pulls', 'repo', 'user']);

    // Project pages GitLab still serves without the /-/ marker. A project has two segments or more, so the first one
    // at index 2 or later ends the path. A subgroup with one of these names is not found, which is rare.
    const GITLAB_SUBPAGES = new Set(['activity', 'blob', 'branches', 'commits', 'compare', 'find_file', 'forks', 'graphs', 'issues', 'merge_requests', 'network', 'pipelines', 'raw', 'settings', 'tags', 'tree', 'wikis']);
    // Same rule as the landing page's sanitizeGitRef: a bad ref is dropped, not repaired.
    const UNSAFE_REF = /^-|\.\.|@\{|[\s\x00-\x1f\x7f]/;

    const SEGMENT_PATTERN = /^[A-Za-z0-9._-]+$/;
    const HOST_PATTERN = /^[a-z0-9.-]+(?::\d{1,5})?$/i;
    const NWO_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}$/;

    function isValidNwo(nwo) {
        return typeof nwo === 'string' && NWO_PATTERN.test(nwo) && !nwo.endsWith('/.') && !nwo.endsWith('/..');
    }

    function repoFromPath(pathname) {
        const [owner, repo] = String(pathname).split('/').filter(Boolean);
        if (!owner || !repo || RESERVED_OWNERS.has(owner.toLowerCase())) {
            return undefined;
        }
        const nwo = `${owner}/${repo.replace(/\.git$/, '')}`;
        return isValidNwo(nwo) ? nwo : undefined;
    }

    // The repository behind a tab's address, for pages where no content script answers. Refs are the first path segment
    // only: a branch with a slash (feature/x) is cut at the slash, because the URL does not say where the ref ends.
    function repoFromUrl(href, hosts) {
        let url;
        try {
            url = new URL(href);
        } catch {
            return undefined;
        }
        const known = { ...hosts, ...DEFAULT_HOSTS };
        const type = Object.hasOwn(known, url.host) ? known[url.host] : undefined;
        if (url.protocol !== 'https:' || !type) {
            return undefined;
        }
        if (type === 'github') {
            const nwo = repoFromPath(url.pathname);
            return nwo && { host: url.host, nwo };
        }
        const segments = url.pathname.split('/').filter(Boolean);
        let path;
        let kind, refType, ref;
        if (type === 'gitlab') {
            let cut = segments.indexOf('-');
            if (cut < 0) {
                cut = segments.findIndex((segment, i) => i >= 2 && GITLAB_SUBPAGES.has(segment));
            }
            path = cut < 0 ? segments : segments.slice(0, cut);
            // With /-/ the page kind follows the dash; older addresses have the kind itself at the cut.
            [kind, ref] = cut < 0 ? [] : segments.slice(segments[cut] === '-' ? cut + 1 : cut);
            if (kind !== 'tree' && kind !== 'blob') {
                ref = undefined;
            }
        } else {
            path = segments.slice(0, 2);
            [kind, refType, ref] = segments.slice(2);
            if (kind !== 'src' || !['branch', 'tag', 'commit'].includes(refType)) {
                ref = undefined;
            }
        }
        if (path.length) {
            path[path.length - 1] = path[path.length - 1].replace(/\.git$/, '');
        }
        const reserved = type === 'gitlab' ? RESERVED_GITLAB : RESERVED_GITEA;
        if (path.length < 2 || reserved.has(path[0].toLowerCase()) || !path.every(isValidSegment)) {
            return undefined;
        }
        try {
            ref = ref && decodeURIComponent(ref);
        } catch {
            ref = undefined;
        }
        return { host: url.host, nwo: path.join('/'), ref: ref && !UNSAFE_REF.test(ref) ? ref : undefined };
    }

    function isValidSegment(segment) {
        return SEGMENT_PATTERN.test(segment) && !segment.startsWith('.') && segment !== '-';
    }

    // One "host type" per line, as typed on the options page.
    function parseHosts(text) {
        const hosts = {};
        for (const line of String(text ?? '').split('\n').map((l) => l.trim()).filter(Boolean)) {
            const [host, type, ...extra] = line.split(/\s+/);
            // As the tab URL reports it: lowercase, and without the default port 443.
            let key;
            try {
                key = HOST_PATTERN.test(host) ? new URL(`https://${host}`).host : undefined;
            } catch {
                // a port above 65535
            }
            if (!key || !['gitlab', 'gitea'].includes(type) || extra.length) {
                throw new Error(`"${line}" is not of the form "host gitlab" or "host gitea".`);
            }
            hosts[key] = type;
        }
        return hosts;
    }

    // The Code menu's "Download ZIP" link follows the branch picker:
    // /o/r/archive/refs/heads/<branch>.zip, /o/r/archive/refs/tags/<tag>.zip, or /o/r/archive/<sha>.zip.
    function parseArchiveRef(href) {
        const match = /\/archive\/(?:refs\/(?:heads|tags)\/)?(.+)\.zip$/.exec(String(href ?? ''));
        return match ? decodeURIComponent(match[1]) : undefined;
    }

    // Language bar entries read like "Kotlin 99.8%"; "Other" is GitHub's remainder bucket, not a language.
    function parseLanguageLabel(text) {
        const name = String(text ?? '')
            .replace(/\s+/g, ' ')
            .replace(/\s*[\d.]+\s*%\s*$/, '')
            .trim();
        return name && name !== 'Other' ? name : undefined;
    }

    // The landing page's /config.js is JavaScript (window.theiaCloudConfig = {...}), which an extension cannot
    // evaluate, but the chart renders additionalApps in a fixed shape. The dev config writes appId instead of
    // serviceAuthToken; both are accepted.
    function parseLandingConfig(text) {
        // The list closes at its own indentation; nested lists such as buildSystems close deeper.
        const block = /^([ \t]*)additionalApps\s*:\s*\[([\s\S]*?)^\1\]/m.exec(String(text ?? ''));
        if (!block) {
            return [];
        }
        const apps = [];
        const entry = /(?:serviceAuthToken|appId)\s*:\s*["']([^"']+)["']\s*,\s*appName\s*:\s*["']([^"']*)["']/g;
        for (const match of block[2].matchAll(entry)) {
            apps.push({ id: match[1], label: match[2] });
        }
        return apps;
    }

    // Plain images come before -templates ones: a template is pointless next to a cloned repository.
    function appsFromLandingConfig(apps) {
        const mapping = {};
        const ordered = [...apps].sort((a, b) => Number(/-templates/.test(a.id)) - Number(/-templates/.test(b.id)));
        for (const { id, label } of ordered) {
            const languages = LANGUAGES_BY_LABEL.find(([pattern]) => pattern.test(label.trim()))?.[1] ?? [];
            for (const language of languages) {
                mapping[language] ??= id;
            }
        }
        return mapping;
    }

    function normalizeUrl(url) {
        try {
            const parsed = new URL(url);
            return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}/`;
        } catch {
            return String(url ?? '');
        }
    }

    function resolveInstallation(settings) {
        const id = settings.installation || DEFAULT_SETTINGS.installation;
        const installation = INSTALLATIONS[id];
        if (!installation) {
            // Saved by a newer copy of this code than the one running here. For an unpacked extension that happens
            // when the files changed on disk: pages read them afresh, the service worker keeps the old ones. Falling
            // back to the default would silently open the wrong EduIDE.
            return { id, unknown: true, label: id, url: '', apps: {} };
        }
        const url = id === 'custom' ? String(settings.customUrl ?? '').trim() : installation.url;
        const detected = url ? settings.detected?.[normalizeUrl(url)] : undefined;
        return detected
            ? { id, ...installation, url, apps: detected.apps, detectedAt: detected.detectedAt }
            : { id, ...installation, url };
    }

    function effectiveApps(settings) {
        const apps = { ...resolveInstallation(settings).apps };
        for (const [language, appDef] of Object.entries(settings.overrides ?? {})) {
            if (appDef) {
                apps[language] = appDef;
            } else {
                delete apps[language];
            }
        }
        return apps;
    }

    function appDefFor(settings, language) {
        return language ? effectiveApps(settings)[language] : undefined;
    }

    // Git hosts an installation announces on its public /api/v1/status (3.x, optional field `gitProviders`). The answer
    // comes from the network, so only a bare lowercase hostname and a known type pass; everything else is dropped
    // instead of repaired. Ports are not accepted: the contract names a host, and a port would need a second look.
    const PROVIDER_HOST = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
    const PROVIDER_TYPES = ['github', 'gitlab'];
    const PROVIDERS_TTL_MS = 24 * 60 * 60 * 1000;
    const PROVIDERS_KEY = 'gitProviders';
    const PROVIDERS_TIMEOUT_MS = 5000;

    function parseGitProviders(status) {
        const list = status && typeof status === 'object' ? status.gitProviders : undefined;
        const providers = [];
        for (const entry of Array.isArray(list) ? list : []) {
            if (!entry || typeof entry.host !== 'string' || !PROVIDER_HOST.test(entry.host) || !PROVIDER_TYPES.includes(entry.type)) {
                continue;
            }
            if (providers.some((provider) => provider.host === entry.host)) {
                continue;
            }
            // Shown as text only; the length cap keeps a hostile value from filling the options page.
            const name = typeof entry.displayName === 'string' ? entry.displayName.trim().slice(0, 64) : '';
            providers.push({ host: entry.host, type: entry.type, displayName: name || entry.host });
        }
        return providers;
    }

    // Hosts the installation announces, overridden line by line by the manually configured ones.
    function mergeHosts(manualHosts, providers) {
        const hosts = {};
        for (const { host, type } of providers ?? []) {
            hosts[host] = type;
        }
        return { ...hosts, ...manualHosts };
    }

    // The status endpoint sits at the origin, whatever path the landing page link has.
    function statusUrl(installationUrl) {
        try {
            const url = new URL(installationUrl);
            return url.protocol === 'https:' || url.protocol === 'http:' ? `${url.origin}/api/v1/status` : undefined;
        } catch {
            return undefined;
        }
    }

    // The announced providers for one installation, cached per origin for a day. A failed fetch keeps whatever the cache
    // holds, even when stale, and reports the failure in `error` for the options page; the other callers ignore it.
    async function loadGitProviders(installationUrl, storageArea, fetchFn, { force = false, now = Date.now() } = {}) {
        const url = statusUrl(installationUrl);
        if (!url) {
            return { providers: [] };
        }
        const origin = new URL(url).origin;
        // One key per installation: a shared object would lose entries when two loads overlap.
        const key = `${PROVIDERS_KEY}:${origin}`;
        const cached = (await storageArea.get(key))[key];
        const valid = cached && Array.isArray(cached.providers) && Number.isFinite(cached.fetchedAt);
        if (valid && !force && now - cached.fetchedAt >= 0 && now - cached.fetchedAt < PROVIDERS_TTL_MS) {
            return { providers: cached.providers, fetchedAt: cached.fetchedAt };
        }
        try {
            const response = await fetchFn(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(PROVIDERS_TIMEOUT_MS) });
            if (!response.ok) {
                throw new Error(`the status page answered ${response.status}`);
            }
            const providers = parseGitProviders(await response.json());
            await storageArea.set({ [key]: { providers, fetchedAt: now } });
            return { providers, fetchedAt: now };
        } catch (error) {
            return valid ? { providers: cached.providers, fetchedAt: cached.fetchedAt, error } : { providers: [], error };
        }
    }

    function buildLaunchUrl(settings, facts) {
        const installation = resolveInstallation(settings);
        if (installation.unknown) {
            throw new Error(
                `This version of the extension does not know the EduIDE "${installation.id}". ` +
                    'Reload the extension on chrome://extensions, then reload this page.'
            );
        }
        if (!installation.url) {
            throw new Error('No EduIDE address is configured. Set one in the extension options.');
        }
        let url;
        try {
            url = new URL(installation.url);
        } catch {
            throw new Error(`"${installation.url}" is not a valid EduIDE address.`);
        }
        if (url.protocol !== 'https:' && url.protocol !== 'http:') {
            throw new Error('The EduIDE address must start with https:// or http://.');
        }
        // facts.nwo is the repository path below the host: owner/repo on GitHub, group/subgroup/repo on GitLab.
        const host = facts?.host ?? 'github.com';
        const nwo = facts?.nwo;
        const valid = HOST_PATTERN.test(host) && (host === 'github.com' ? isValidNwo(nwo) : typeof nwo === 'string' && nwo.split('/').length >= 2 && nwo.split('/').every(isValidSegment));
        if (!valid) {
            throw new Error('This page is not a repository.');
        }
        const appDef = appDefFor(settings, facts.language);
        if (appDef) {
            url.searchParams.set('appDef', appDef);
        }
        // Always HTTPS: Scorpio passes GIT_URI to new URL(), which rejects the scp-style SSH form.
        url.searchParams.set('gitUri', `https://${host}/${nwo}.git`);
        if (settings.sendRef && facts.ref) {
            url.searchParams.set('gitRef', facts.ref);
        }
        return url.toString();
    }

    async function loadSettings(storageArea) {
        const stored = await storageArea.get(DEFAULT_SETTINGS);
        return {
            ...DEFAULT_SETTINGS,
            ...stored,
            overrides: { ...(stored.overrides ?? {}) },
            detected: { ...(stored.detected ?? {}) },
            hosts: { ...(stored.hosts ?? {}) }
        };
    }

    const api = {
        INSTALLATIONS,
        DEFAULT_SETTINGS,
        isValidNwo,
        repoFromPath,
        repoFromUrl,
        parseHosts,
        parseGitProviders,
        mergeHosts,
        statusUrl,
        loadGitProviders,
        parseArchiveRef,
        parseLanguageLabel,
        parseLandingConfig,
        appsFromLandingConfig,
        normalizeUrl,
        resolveInstallation,
        effectiveApps,
        appDefFor,
        buildLaunchUrl,
        loadSettings
    };

    root.EduIDE = api;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
})(globalThis);
