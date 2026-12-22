# Solstice — Proto review-loop example

A small React 19 + Vite 8 travel booking app demonstrating `@protohq/cli` prototypes, flows,
states, roles and anchored review comments.

## Run locally

```sh
bun install
bun run check
bunx proto login
bunx proto dev --open
```

`bun run check` runs `proto check && vite build` to verify every prototype, flow and production
boundary guard.

Sign in with a free Proto account before opening the gallery. Use the address printed by
`proto dev` (normally `http://127.0.0.1:4400/p/solstice/`).

## Audit a prototype

Add the Playwright peer and Chromium, then audit one prototype locally.

```sh
bun add -d playwright
bunx playwright install chromium
bunx proto audit run stay-checkout --no-visual
bunx proto audit review stay-checkout --json
```

The first audit command checks every state in Chromium and sends no cloud requests.
The second command prints the local review packet for an agent review.
To check the design contract, add a `DESIGN.md` file and run `bunx proto design sync`.
