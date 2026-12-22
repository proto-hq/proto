# Configuration example

Place this file at your app root as `proto.config.ts`. Install `@protohq/cli`, then use
`proto init --skills` for the Vite plugin and canvas setup. Prototype views should receive fixtures
and callbacks through props; keep API clients and authentication in production routes.

The `audit` block is optional. It audits two widths in both themes, turns off the anti-slop
checks and reports small tap targets as warnings. Remove it to use the default audit settings.
