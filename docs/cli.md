# CLI and configuration

Install `@protohq/cli` in a React 19 + Vite 8 app, then run `proto login`, `bun run proto init --skills`, and `bun run proto dev`. Pass `--app <dir>` in a monorepo. The binary is named `proto`.

## Invocation and account model

```sh
proto <command> [positionals] [options] [--json] [--app <dir>] [--verbose]
```

- `--json` prints a single JSON value on stdout. Human output is for people and may change. Exception: `proto mcp --json` writes startup errors to stderr so stdout stays reserved for JSON-RPC.
- App selection uses `--app <dir>` (relative to the working directory, or `apps/<dir>`). Without it, Proto walks up to the nearest `proto.config.ts`, then tries a single `apps/*/proto.config.ts`. Multiple matches fail with `app_required`.
- Unknown flags, missing values, and extra positionals exit `2`. Use `proto --help`, `proto -h`, or `proto help` for the command list. Use `proto dev --help`, `proto dev -h`, or `proto help dev` for a command’s arguments and options. `proto version` and `proto --version` print the installed version. Add `--json` to version for `{ version }`, or to command help for `{ command, summary, usage, arguments, options }`.
- `--remote` works only on comment commands, review commands, and `proto url`, always paired with `--share <slug>`.

Local authoring, human review in the gallery, and static builds are Free. Headless Free commands
such as `proto check` and `proto build` and the Vite, Storybook, and Vitest integrations need no
login or network access. Interactive `proto dev`, `proto start`, `proto init`, and `proto mcp`
startup require a free account from `proto login`. A stored login lets these commands start if the
sign-in check cannot reach Proto Cloud. A nonempty `CI` other than `false` or `0` skips this
startup check.

## Local agent operations

Local `comments *`, `screenshot`, `evidence`, the four References commands and every local MCP tool call require Pro access.
So do `proto audit run`, `proto audit except`, `proto audit review submit`, `proto audit review run` and `proto rules propose`.
Proto validates audit reports and rule proposals locally before the online access check. If Proto Cloud cannot confirm access, the operation stops. An
Editor seat in a Pro workspace covers unlimited operations. Otherwise, the account has a one-time
allowance of 100 free operations that never resets. Each admitted operation uses one from the
allowance, even if it fails afterwards. Starting `proto mcp` uses no operations. CLI comments with
`--remote --share <slug>` use the hosted share's access rules.

In CI, set `PROTOHQ_TOKEN` to a CLI token from a Pro Editor seat holder for Pro operations. The
published CLI uses `https://api.protohq.design` for agent access and allowance status even when
`PROTOHQ_API_URL` points elsewhere. See your balance in `proto whoami --json` under `agentAccess`.
When `CI` is unset or disabled, `proto dev`, `proto start`, and `proto init` show an `Agents`
line when the account check succeeds and a balance is available for an account without a seat.
You can also see your allowance on Home and Billing in the web app. The local gallery and web
app show a notice when 20 or fewer operations remain or the allowance is used up. Proto may
email you once when the allowance runs low and once when it is used up.

`proto --help` marks Pro commands with `(Pro)`. `proto --help --json` keeps `commands` as a
`string[]` and adds a `plans` map from local command names to `"free"` or `"pro"`.

## Upgrading

Proto Cloud requires 0.3.0 or later. Version 0.2.x can no longer sign in or access Proto Cloud.
Install `@protohq/cli@latest`, sign in with `proto login`, and refresh your agent skills with
`proto init --skills`.

When upgrading from `0.1.x`, replace legacy package imports with `@protohq/cli` across every workspace manifest and remove any legacy `remote` block nested under `review` in `proto.config.ts`; run `proto login` instead for hosted review access.

## Shared local address and lifecycle

`proto dev` starts Proto in the background when needed and serves every project gallery under one address:

```console
$ proto dev
Started Proto in the background. Stop it with: proto stop
Proto    http://127.0.0.1:4400/p/solstice/
Home     http://127.0.0.1:4400/
```

- Ctrl-C stops only the project running in that terminal. Other projects and Proto stay up.
- `proto start` and `proto stop` manage the background server idempotently. Stopping Proto leaves project terminals alive and waiting for the next `proto start`; their isolated preview servers remain reachable.
- `proto status --json` inspects daemon state, versions, project URLs, and preview origins without starting anything.
- `proto dev --json` prints one stdout JSON line and sends later lifecycle updates to stderr.
- `PROTOHQ_PORT` chooses Proto's port (default `4400`, remembered between starts). Stop Proto before changing the port (`proto stop`, then `PROTOHQ_PORT=4500 proto start`).
- Use `proto url <slug>` for a gallery link and `proto url <slug> --bare` for the isolated preview URL after the project's first start.

## Command groups

| Group                                             | Commands                                                                                                                                                                                           |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lifecycle                                         | `proto init`, `proto dev`, `proto start`, `proto stop`, `proto status`, `proto build`, `proto mcp`                                                                                                 |
| Discovery & checks                                | `proto list`, `proto check`, `proto url`, `proto flow list`, `proto flow show`, `proto flow coverage`                                                                                              |
| Prototype audits                                  | `proto audit run`, `proto audit show`, `proto audit except`, `proto audit review submit`, `proto audit review run`                                                                                 |
| Project rules                                     | `proto rules list`, `proto rules propose`                                                                                                                                                          |
| Personal agent settings                           | `proto agent list`, `proto agent check`, `proto agent use`, `proto agent add`, `proto agent remove`                                                                                                |
| Scaffolding & evidence                            | `proto new`, `proto flow new`, `proto screenshot`, `proto evidence`                                                                                                                                |
| Review store (local or `--remote --share <slug>`) | `proto comments list`, `show`, `add`, `reply`, `resolve`, `reopen`, `edit`, `attach`, `detach`, `attachments`, `delete`; `proto review status`                                                     |
| Human-only review & account                       | `proto review approve`, `proto review reopen`, `proto review unlock`, `proto login`, `proto logout`, `proto whoami`, `proto workspace list`, `proto workspace use`, `proto share`, `proto migrate` |

See the generated [command catalog](commands.md) for the complete CLI and local MCP matrix, and the [CLI skill reference](../skills/proto/references/cli.md) for detailed JSON response shapes.

## Audit a prototype

Install Playwright and Chromium in your app. Replace `orders` with a slug from `proto list`.

```sh
proto audit run orders --json
proto audit show orders
proto audit run orders --width 390 --theme dark
proto audit run --stale --strict
```

The first command checks every state in Chromium. Defaults use the first role, light theme and widths of 390, 834 and 1440 px.
Use `audit.widths` and `audit.theme` in `proto.config.ts` to change the defaults.
`proto audit show <slug>` reads the last complete record offline for Free.
The third command runs a partial audit. A state, role, width or theme filter preserves the full record.

Without a slug, `proto audit run` checks missing and stale records. Use `--all` to check every prototype.
`--strict` exits 1 for incomplete audits or open failures, including failures with a pending exception.
Use `proto audit except <id> --reason <text> [--prototype <slug>]` to propose an exception. Omit `--prototype` for project scope.
In the local Audit tab, a person can accept or reject proposals and accept eligible findings as a baseline.
Commit `proto/audit/records/<slug>.json` and `proto/audit/exceptions.json`.

### Inspect the Origin view

Set `audit.owners` in `proto.config.ts` to enable **Origin** in the local **Audit** tab.
Use app-relative file patterns. For example, these settings distinguish the design system from other shared components.

```ts
import { defineProtoConfig } from "@protohq/cli/config";

export default defineProtoConfig({
  title: "Product review",
  prototypes: "src/**/*.proto.tsx",
  audit: {
    owners: {
      kit: ["src/components/ui/**"],
      shared: ["src/components/**"],
    },
  },
});
```

Select **Origin** to see the regions in the preview. Point at a region to inspect its source file.
Proto checks Kit patterns before Shared patterns. Files that match neither count as Local.
A component that forwards props to its root can show the file that uses the component.

### Project rules

Use `proto rules list` to inspect all rules and their status offline for Free.
If reviewers repeat a correction, use `proto rules propose --file <path> [--from <comment-id>]`.
For example, save this proposal as `kpi-row.json` in the app root. Replace both paths with files from your project.

```json
{
  "id": "kpi-row",
  "title": "Group KPI cards in the kit row",
  "kind": "container",
  "scope": { "prototypes": ["orders*"] },
  "container": {
    "child": "src/components/kpi-card.tsx",
    "parent": "src/components/kpi-row.tsx",
    "min": 3
  }
}
```

Replace `orders-2` with an existing local comment ID. Omit `--from` if the rule has no origin comment.

```sh
proto rules propose --file kpi-row.json --from orders-2 --json
proto rules list --json
```

Proto saves the proposal in `proto/rules/<id>.json`. Commit this file with your project.
Use a unique lowercase slug for the ID. Do not supply `status`, `proposedBy`, `origin` or `impact`.
For measurable rules, Proto checks the default state of each prototype in scope and records which prototypes fail.

On the gallery **Rules** page, inspect the scope, origin and impact. Only a person can change the status.
**Approve** changes `proposed` to `active`. **Reject** changes `proposed` to `rejected`. **Retire** changes `active` to `retired`.
Only active rules apply to matching prototype slugs.

- `container` counts direct children from the child file that measure at least 60 × 40 px.
  At the threshold, the parent must come from the child file or the parent file.
  The default threshold is 3. Set `container.min` to a value from 2 to 20.
- `text-fits` fails when text from `textFits.source` clips. Neither an exception nor the baseline can waive this finding.
- `guidance` adds `guidance.text` to the audit result and the review packet. It creates no automatic finding.

For an invalid proposal, correct the field that `invalid_rule` identifies. For an invalid stored rule, `proto check` reports `rule_invalid` and exits 1.
If a source file disappears, `proto check` warns with `rule_target_missing`. This warning does not change the exit code.

### Submit a review packet report

A complete full audit writes a local packet unless `audit.review` is `false`.
Read `review` in the corresponding entry of `audits`. Its `file` points to the packet JSON, and `shots` gives the screenshot count.
Keep the cache in `node_modules/.cache/proto/review/` local.

1. Inspect each screenshot and element map in the packet. Read the resolved comments and known findings.
2. Copy the packet ID and revision into the [report format](../skills/proto/references/cli.md#audit-review).
3. For each `guidance` rule you judge, return its `ruleId` and one `verdict` of `pass`, `fail` or `unsure`.
4. For `fail` or `unsure`, include the zero-based `shot` index and an `element` ID from that shot.
5. Send the report with `proto audit review submit <packet> --file <path>` or [local MCP](mcp.md#local-audit-tools).

A second valid report replaces the first report for that packet.
In **Suggested by agent**, a person confirms or dismisses each suggestion. Suggestions never affect the strict exit code.
`proto check` warns with `audit_stale` for a stale record or `audit_review_pending` for a current record that needs a report.
Neither warning fails the check.

### Create a rule from a suggestion

1. Confirm a suggestion in the local **Audit** tab.
2. Select **Create rule** to open a draft on the **Rules** page.
3. Check the title and scope. The default `guidance` draft uses the suggestion note and shows which prototypes receive it.
4. If you choose `container` or `text-fits`, select **Dry run**. Inspect the flagged prototypes.
5. Select **Save rule** to create an active rule with the suggestion ID as its origin.

Only a person can perform these steps. The **Rules** page shows the last use and report count across current records.

### Connect a local agent

Use Claude Code, Codex, OpenCode, Antigravity or a custom Agent Client Protocol (ACP) provider.
The following Free commands manage personal settings in `~/.config/protohq/agent.json`. They accept `--json`.

| Command                                                       | Effect                                                                                    |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `proto agent list`                                            | List providers without starting them.                                                     |
| `proto agent check [id]`                                      | Start a provider for a handshake without a prompt. Omit the ID for the selected provider. |
| `proto agent use <id>`                                        | Select a provider. Use `proto agent use --none` to disconnect.                            |
| `proto agent add <id> [--name <text>] -- <command> [args...]` | Register a trusted custom provider. Custom providers have no restricted mode.             |
| `proto agent remove <id>`                                     | Remove a custom provider.                                                                 |

For example, run `proto agent check codex` and inspect its status before you run `proto agent use codex`.
Start a review in the local Audit tab or run `proto audit review run orders --ask`.
Use `--agent <id>` to override the selection for one run. The provider uses its own login and plan.
Proto checks access before launch. The report uses one operation. A full audit to refresh the packet uses one more.

With `--ask`, you can allow an action once in an interactive terminal. By default, Proto denies requests that require your decision.
Use `--json` to read the final `run` and `suggestions`. Only one agent run can be active per project.

| Error                                            | Action                                                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `agent_unknown`, `agent_not_connected`           | Check the IDs with `proto agent list` and select a provider.                               |
| `agent_not_installed`, `agent_auth_required`     | Follow the provider's installation or login instructions. Repeat `proto agent check <id>`. |
| `agent_start_failed`, `agent_stopped`            | Verify the provider command and its ACP handshake.                                         |
| `agent_run_busy`                                 | Finish or cancel the active review first.                                                  |
| `agent_no_report`                                | Check that the agent submitted a report for this packet.                                   |
| `agent_run_timeout`                              | The run exceeded ten minutes. Inspect the last step before you retry.                      |
| `review_packet_unknown`, `review_packet_expired` | Run a full audit and use the new packet ID and revision.                                   |
| `review_report_invalid`                          | Correct the reported field and submit the report again.                                    |

## Exit codes and errors

| Exit | Meaning                         | Typical codes                                                                                                           |
| ---- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `0`  | Success (warnings allowed)      | —                                                                                                                       |
| `1`  | Check problems or runtime error | `invalid_config`, `slug_taken`, `comment_not_found`, `port_in_use`, `daemon_unavailable`, `project_offline`, `key_busy` |
| `2`  | Usage error                     | Unknown command or flag, missing argument, `app_required`                                                               |
| `3`  | Missing optional peer           | `playwright_missing`, missing `@modelcontextprotocol/sdk`                                                               |
| `4`  | Remote or authentication error  | `not_logged_in`, `auth_required`, `plan_required`, `seat_required`, `cli_outdated`                                      |

Structured errors print `{ "error": { "code", "message" } }` with `--json` and can include extra
fields. An agent access denial (`plan_required` or `seat_required`) ends with the action in
`next`. Use its URL to upgrade, ask an owner to upgrade, or ask an owner for an Editor seat.
An agent check's `rate_limited` error includes `retryAfter` in seconds.

Allowance notices go to stderr on first use and when 20 or fewer operations remain. Agents
relay each stage once (first use, low, used up). See the [error registry](errors.md) for codes and
HTTP statuses.

## Configuration

Configuration lives in `proto.config.ts` using `defineProtoConfig` from `@protohq/cli/config`. Every key, type, and default is documented in [Configuration](configuration.md) and mirrored in the [JSON Schema](../schema/proto-config.schema.json). Because JavaScript functions, regular expressions, and cross-field rules cannot be expressed in JSON Schema, always validate your config with `proto check`.

For Vite, Storybook, and Vitest setup see the [setup skill](../skills/proto/references/setup.md); for prototypes, flows, and canvas patterns see the [authoring skill](../skills/proto/references/authoring.md).

## Review changes

After verifying a fix, start from the open thread. Save the latest reviewer message ID before
answering. This example uses `jq` and `uuidgen` to create one local delivery. Replace the
comment ID and the note with the one you just verified.

```sh
original=$(proto comments show people-1 --json) &&
printf '%s' "$original" | jq -e '.status=="open" and .thread[-1].author=="reviewer"' >/dev/null &&
note="Added Clear filters to the empty state. Verified at 834 px." &&
reply=$(proto comments resolve people-1 --note "$note" --json) &&
delivery=$(printf '%s' "$reply" | jq -ce --argjson prior "$original" --arg note "$note" --arg id "$(uuidgen)" '
  .comment
  | select(.status=="resolved" and .thread[:-1]==$prior.thread)
  | select(.thread[-1].author=="agent" and .thread[-1].body==$note)
  | {id:$id,items:[{commentId:.id,requestId:$prior.thread[-1].id,replyId:.thread[-1].id}]}
') &&
printf '%s' "$delivery" | proto comments round create --delivery - --json
```

Send the returned `url` first. It opens the request, reply and original view. A local link
renders the current working copy. Start `proto dev` in that app if it is offline, and
restart an older server with the matching CLI. A hosted link opens the retained version.
Reviewers can check, skip or request changes on the same thread. Personal checks are separate
from resolution and human approval. Use **Comments → Rounds** for project history or
**History** on one screen. J and K move between requests. C toggles pins and outlines without closing
the discussion. To change this shortcut, remap `round.markers` in Settings → Shortcuts.
When both captures are available, press B to compare, then hold B for Before. Release to
return to After. Choose **Live preview** to interact with the result.

Keep one fresh UUID and the exact input for each verified batch. Include 1–1,000 unique
comments, up to 1,000 optional `affected` entries and at most 1 MiB of UTF-8 JSON.
Each related screen needs a delivered prototype slug and a 1–280 character reason.
Only include screens where you verified the same change. Direct requests take precedence.
Leave questions open and report them separately. With zero verified fixes, omit the round.

For hosted delivery, use `--remote --share <slug>` throughout. Include the exact numeric
`version` and lowercase SHA-256 `snapshot` from the successful publication of the verified
change. Publishing needs separate authority. Never substitute another version on
`snapshot_stale` or send a hosted link after a failed publication. For example, given
these IDs on the directory share and this publication receipt, run

```sh
cloud='{"id":"a708413d-96e1-41c3-a815-c2630709b4ec","version":7,"snapshot":"0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef","items":[{"commentId":"people-1","requestId":"38e03dac-fa27-45e4-89bd-a8bf52535826","replyId":"f8f12788-9cd0-4803-bcf0-8b7730a8d140"}],"affected":[{"slug":"teams","reason":"Uses the same empty-state action."}]}'
printf '%s' "$cloud" | proto comments round create --remote --share directory --delivery - --json
```

If the response is lost, use `proto comments round show <uuid> --json` or repeat create
with the same payload and ID. Never resolve again to recover a link. On `round_conflict`,
inspect the existing delivery. On `round_item_changed`, reread the thread and verify the
answer. Use `proto comments round list --limit 50 --json` and pass `nextCursor` back as
`--cursor` for older deliveries. The page size is 1–100. Add the same remote flags for
hosted reads. A pruned preview leaves the discussion available.

For an optional comparison, the reviewer first chooses **Include current frame** and sends
the preview with the request. For a local After, match the original theme, role, state,
dimensions and scroll in CSS pixels, for example
`proto screenshot people --state empty --theme dark --role admin --width 834 --height 900 --scroll-x 0 --scroll-y 0`.
Inspect the PNG and attach it to your verified answer with `proto comments attach <id> <png> --message <n>`
using its one-based message number. Hosted After images must come from the authorized delivered
preview or exact published artifact. Leave evidence out when either frame is unavailable or mismatched.
