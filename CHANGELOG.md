# Changelog

## Unreleased

## v0.3.11

- Expo comments and HTML evidence now include Skia drawings from the preview.
- Frame captures now include local React Native images and their tint colors.
- Proto recognizes an Expo app when a prototype re-exports `ExpoApp` as its default component.

## v0.3.10

### React Native with Expo

- Proto now previews Expo apps with SDK 58 or newer. `proto init` detects Expo, and `proto dev` opens
  the screens of your app in an iPhone layout. See [React Native with Expo](docs/expo.md).
- Give a state a `route` to open that Expo Router screen. **Screens** groups the states by route and
  lists the routes that have no prototype yet.
- `ExpoApp` from `@protohq/cli/expo` applies example storage, locale and `fetch` responses. Proto
  blocks each data request that has no example response. **Device** lists the requests.
- Select the Compact, Standard or Large iPhone size. Compare, flows, captures, audits, static builds
  and hosted shares support the same prototypes.
- A comment stores the visible route. Open the comment to return to that screen.
- `proto url`, `proto screenshot`, `proto evidence` and `proto comments add` accept `--route`.
- The preview shows the iOS layout only. It does not run a simulator or native menus.

### Fixes

- **Open thread** now opens the state that contains the comment. When you select a different state,
  Proto clears the selected comment.

## v0.3.9

### Performance

- All gallery tabs of one browser now share one connection to the local server. Tabs no longer
  change to polling when you open many of them.
- A hidden tab waits to refresh its data until you show it. It releases its previews after
  60 seconds and loads them again when you return.
- `proto dev` uses less CPU to read prototype stages and approvals. In one project with 451
  prototypes, the CPU time of the first read decreased from 44 to 5.5 seconds.
- After a file change, `proto dev` parses only the changed files.
- When the Vite cache is empty, a separate process prepares the preview dependencies. The gallery
  opens before that work ends.
- Previews load dependencies without source maps. DevTools shows the bundled text of a dependency,
  not its original files.

### Fixes

- The breadcrumbs of an open screen or flow no longer shrink and disappear after the page loads.
  They also return to full size when the window grows.

## v0.3.8

### Prototype audits

- `proto audit run` now runs 56 local checks for layout, accessibility, typography, design tokens,
  motion, runtime errors and decorative patterns. It works offline and uses no agent allowance.
- `proto design sync` compiles the tokens of `DESIGN.md` into `proto/design.lock.json`. Commit this
  file. The front matter of `DESIGN.md` needs a `version: 1` line.
- Audits also check the hover, focus and reduced motion states. Use `--no-cdp` to skip these checks
  for one run.
- Audits for an Editor, Admin or Owner in a Pro workspace also include a visual evaluation. For this
  evaluation, Proto sends masked captures and design text to Proto Cloud and its AI model provider.
  Use `--no-visual`, or set `audit.visual.enabled: false`, to send nothing. CI skips it by default.
- Mark private content with `data-proto-redact` to mask it in captures. Proto masks password fields
  automatically and discards a capture when it cannot verify the mask.
- `proto audit review <slug>` opens or makes a local review packet offline.
- Create `decision` rules on the **Rules** page. Each rule asks the visual evaluation one question.

### Agent models

- Select a model, an effort and a speed for each connected agent in the gallery or with
  `proto agent use <id> --model <value> --effort <value> --speed <value>`.
- `proto agent models [id]` lists the values that the agent offers. Use `--refresh` to read them
  again.
- Use the same flags on `proto audit review run` to change only that run. Proto sends no prompt
  if the agent does not confirm a value.

### Fixes

- **Include current frame** now captures text that uses a loaded web font. Empty overlays, such
  as avatar borders, no longer block the capture.

## v0.3.7

### Prototype audits

- `proto audit run` checks each prototype state in Chromium at several widths. It reports clipped
  or overlapped text, split identifiers, broken assets and console errors.
- The local **Audit** tab shows the findings. A person accepts or rejects exceptions and can accept
  eligible findings as a baseline. Commit `proto/audit/records/` and `proto/audit/exceptions.json`.
- `proto audit show` reads the last record offline for Free. `proto check` warns when a record is
  stale. Use `--strict` to fail CI on open findings.
- Set `audit.owners` in `proto.config.ts` to see Kit, Shared and Local regions in the **Origin** view.

### Project rules

- Turn repeated review corrections into project rules in `proto/rules/`. Rule kinds are `container`,
  `text-fits` and `guidance`.
- Agents propose rules with `proto rules propose` or local MCP. Only a person approves, rejects or
  retires a rule on the gallery **Rules** page.
- Create a rule from a confirmed agent suggestion. Measured rules require a dry run before you save.

### Agent reviews

- A full audit writes a review packet with screenshots and element maps. An agent judges each
  `guidance` rule and submits a report with `proto audit review submit` or local MCP.
- Connect Claude Code, Codex, OpenCode, Antigravity or a custom ACP provider with `proto agent`.
  Start a review from the Audit tab or with `proto audit review run`.
- `proto share` reports broken assets and console errors in its `audit` summary. These findings do
  not block publication.

## v0.3.6

### Fixes

- You can now install Proto in projects that use Storybook 11 and run their stories in the
  gallery and in static builds. Storybook 10.6.x remains supported.
- Links in a hosted share now keep the workspace and share in their address. Open in a new tab,
  middle-click and copied link addresses no longer go to a broken `/s/` page.
- In a hosted share, the skip link and the Drafts jump in the screen index now stay on the page.
  They no longer go to a broken `/s/` page.

## v0.3.5

### Keyboard shortcuts

- Press `?` for the current page's shortcuts. The command palette shows the actions you can run.
- Change keys in **Settings → Shortcuts**. Local galleries share `~/.config/protohq/keymap.json`.
  Hosted shares and static galleries save changes in the browser. The web app keeps separate keys
  under **Account → Shortcuts**.
- Turn off character-key shortcuts from Settings. Preview frames forward keys for eligible
  navigation and view actions while focus stays in the preview.

## v0.3.4

### References

- The local gallery has boards, numbered rounds and a project library for visual references.
  People can answer Yes, Maybe or No in a single review or narrow a set in compare mode.
- The gallery is Free. `proto refs push`, `refs answers`, `refs list` and `refs show` require Pro
  agent access. Local MCP provides tools for the same operations.
- The first `proto dev` creates `proto/refs/.gitignore` if it is absent, even without any boards.
  Commit the board JSON files. Image bytes stay in the local image store.
- The Free command `proto refs import` copies Ref Picker collections and recorded answers into
  local boards. Use `--dry-run` to check the counts before import.

## v0.3.3

### Git worktrees

- Proto groups the Git worktrees of one repository as checkouts of one project. The home page
  shows one card per project and lists its running checkouts. Stopped checkouts stay behind one
  disclosure.
- The project switcher and search show the checkouts of the current project first. The
  breadcrumb and the unavailable page name the branch of the checkout.
- Proto removes stopped linked worktrees from the registry after 7 days. Main checkouts and
  folders outside Git keep 30 days.
- `proto forget <label...>` removes stopped projects by hand. It refuses a running project and
  supports `--json`.

## v0.3.2

### Screen catalog

- Screens now shows an app map by module and route, with links to states and flows. Drafts move
  to the Drafts area.
- The local gallery shows review stages and can filter Screens by stage. Proto compares source
  files with the fingerprint it records at approval. Changed files trigger a warning in `proto check`.
- Review events move from Comments to the History tab. The tab shows dates, commits and changes
  since approval when that data is available.
- Set `routes` in `proto.config.ts` to list routes without screens. `proto list --json` includes
  page groups, route gaps and prototype stages, approvals and changes.

## v0.3.1

### Performance

- `proto dev` discovers preview dependencies at startup to reduce reloads when you open a prototype.
  It checks ignored directories once and parses each story file once when building the gallery index.

### Fixes

- `proto dev` skips Git-ignored paths in its watchers. On macOS it uses native file notifications
  by default. Set `PROTOHQ_POLL=1` if the filesystem misses notifications.

## v0.3.0

### Breaking

- Local MCP tool calls and local `proto comments *`, `proto screenshot` and `proto evidence`
  now require an online Proto Cloud check, including in CI. An Editor seat in a Pro workspace
  covers unlimited operations. Accounts without a seat can use 100 free operations once,
  with no reset. Local authoring, human review and static builds stay Free. Proto Cloud cuts
  off 0.2.x clients. Update to `@protohq/cli@latest` (0.3.0 or later), sign in with
  `proto login`, and rerun `proto init --skills`. To keep using agent tools after the allowance
  runs out, follow the upgrade or seat action the CLI or MCP returns.

## v0.2.3

### Help and first run

- `proto --help` groups commands, and `proto <command> --help` shows that command's arguments,
  options and docs link. `--json` returns help and version output as JSON.
- Running a command outside a Proto app reports `not_initialized` with the `proto init` or
  `--app <dir>` fix. Invalid config errors name their cause, and JSON errors no longer contain
  terminal color codes.
- Install hints for Playwright and Chromium, and the `proto init` and `proto login` recovery
  commands, use your package manager (npm, pnpm, Yarn or Bun).
- `proto new` without a valid target shows both usage forms. `proto logout` succeeds when you are
  already signed out.

### Login and sharing

- `proto login` honors the API's retry wait and backs off on rate limits. It reports
  `rate_limited` with `retryAfterSeconds`, `service_unavailable` for persistent server errors,
  `network_unavailable` for connection failures, and `login_interrupted` when a login may have
  completed during an outage.
- `proto share` retries a busy publish up to three times within 60 seconds, printing one progress
  line per wait on stderr. It reports `publish_busy` if the window runs out. `--json` output stays
  one JSON document.
- Seat changes that Stripe is still confirming report `billing_update_pending`.

### Fixes

- `--json` output stays clean when Vite plugins log to stdout; their logs go to stderr.
- `proto dev` refreshes Tailwind CSS when prototype or draft files are added or removed.
- Screenshots and share captures wait for animations and transitions to finish.

## v0.2.2

### Interactive account requirement

- Free still runs locally, but `dev`, `start`, `init` and `mcp` now require a free account via
  `proto login` (Google, GitHub or an email link). Other local headless commands and integrations
  remain login-free. Runners that do not export `CI` must set `CI=1` or provide `PROTOHQ_TOKEN`.
- The bounded session probe sends CLI headers (version, platform/architecture, device kind and
  hostname in `User-Agent`) to the Proto API. Stored sessions work offline; only explicit
  credential rejection blocks interactive use. `proto mcp --json` startup errors use stderr
  to preserve its JSON-RPC stdout stream.

## v0.2.1

### Fixes

- The npm package page now links to the `proto-hq/proto` repository for source, issues and docs.

## v0.2.0

### Features

- Serve every local project at one Proto address, with a project home and project switching.
- Add `proto start`, `proto stop` and `proto status` with JSON output for agents. Project terminals
  survive a Proto stop and reconnect on start; Ctrl-C stops only the current project.

### Migration to one local address (**breaking**)

- Import from `@protohq/cli` everywhere and pin the new version in every workspace
  manifest that uses it, not only the gallery app's manifest.
- Remove a legacy `review.remote` block from `proto.config.ts`; run `proto login` instead for
  hosted review access.
- Remove `dev.port` from `proto.config.ts`. Every project now uses Proto's shared address;
  `dev.poll` and `dev.allowedHosts` remain supported. An old port key fails with `invalid_config`.
- Replace `--port` on `proto dev`, `proto stories run` and `proto stories url` with
  `PROTOHQ_PORT` when selecting Proto's address. The flag now fails as `invalid_input` (exit 2).
- `PROTOHQ_PORT` used to select a per-project gallery port, with the preview at the next port.
  It now selects the shared background Proto port (default 4400), remembered for later starts
  and URL commands. Stop Proto before starting with a different value. Previews and story roots
  have reserved per-project addresses; discover previews with `proto url <slug> --bare` and
  running story addresses with `proto status --json`.
- Gallery links now use `http://127.0.0.1:4400/p/<label>/`; `/` lists all known projects.
  Replace bookmarks that used a project gallery at `/` with its printed project URL.
- `proto dev --json` used to return `{ origin, renderOrigin }`. It now writes one stdout JSON
  line with `{ url, home, label, projectId, state, renderOrigin }` and keeps serving the project;
  lifecycle updates and warnings go to stderr. A second invocation returns `already_running`
  and exits 0; its `renderOrigin` may be `null` during startup.
- `project_mismatch` is removed. Captures find the owning project through its lock and verify
  its server instance. `project_busy` identifies another capture or a startup that did not finish
  within 60 seconds; `project_offline` identifies a project that stopped or lacks a preview address.
- Rerun `proto init --skills` to refresh shipped agent guidance and rewrite an older fixed-preview
  design record to `preview: "proto url {slug} --bare"`. Regenerate evidence to replace embedded
  local origins with source paths. Committed review files are unchanged; old unsent browser
  comment drafts are left in place and are not migrated into the project-specific draft store.

### Hosted collaboration

- Proto is distributed as `@protohq/cli`, with free local authoring and review under its EULA.
- Hosted snapshots support invitations, comments and browser approval.
- Workspace identity, Editor seats and billing support hosted collaboration.
- CLI login and explicit share selection connect local agent workflows to hosted review.

---

This curated changelog describes user-facing changes. Published release notes identify released versions.
