# React Native with Expo

Proto renders an iOS preview in a browser with React Native Web. Text can wrap differently on a phone.
Use Expo SDK 58 or newer. Put app code in `src` and Expo Router files in `src/app`.

## Install

Run these commands in the app directory. Use your project's package manager.

```sh
bun add -d @protohq/cli
bunx proto login
bunx proto init --skills --json
bun install
bunx proto dev
```

- A Vite config selects web setup. Use `proto init --expo` to select Expo and keep that file unchanged.
- Read `dependencies` in the JSON result. Run the command in `install` after the first setup.
  Init adds missing development dependencies to `package.json`. It never installs them or changes existing versions.
- Expect Vite `^8`, React DOM at the React version, `react-native-web` at `~0.21.4` and `vite-plugin-rnw` at `0.0.13`.
  With Uniwind, match `@tailwindcss/vite` to `tailwindcss`. Route projects also need `expo-router` at `~58` and `react-native-safe-area-context`.
- If `skipped` is true, keep the existing setup. Use `--skills` to update the installed skills.
- Without `src/app`, edit the React Native draft in `src/drafts/welcome/index.proto.tsx`.
  Proto ignores a root `app/` directory. For a component prototype, compose the view beside its source as in [Authoring](authoring.md).

## Open the app

Edit `src/prototypes/app.proto.tsx`. Keep prototypes outside `src/app`. Expo Router treats files there as routes.
Import one `ExpoApp` directly from `@protohq/cli/expo`. Never import a route or an app store in the prototype.
The canvas and prototype see empty storage during import. Proto applies fixtures before it loads the routes.

```tsx
import { definePrototype, type PrototypeProps } from "@protohq/cli";
import { ExpoApp, type ExpoFixtures } from "@protohq/cli/expo";

const examples: Record<string, ExpoFixtures> = {
  item: {
    locale: "pt-BR",
    storage: { session: "example" },
    fetch(request) {
      if (new URL(request.url).pathname === "/api/items/42") {
        return Response.json({ id: "42", name: "Notebook" });
      }
    },
  },
};

export const meta = definePrototype({
  title: "App",
  states: [
    { id: "launch", label: "First launch" },
    { id: "item", label: "Item", route: "/item/42?tab=notes" },
  ],
});

export default function App({ state }: PrototypeProps) {
  return <ExpoApp fixtures={examples[state]} />;
}
```

Use literal state routes. Start each path with one slash. Include at most 1,000 characters after percent encoding.
Use real parameter values for dynamic routes. A state without a route accepts redirects from `/` and covers no route.
Set `route: "/"` to request the root explicitly. A missing state route opens the app's not-found screen.

Check pending routes in **Screens**. Copy the state entry and supply concrete parameters.
An explicit `routes` list replaces the inventory from `src/app`. Drafts never cover routes.
Use `proto list --json` to check `platform: "ios"` and state routes. Flows use the state route before `meta.route`.

## Supply data

**Never include real credentials or customer data.** Static builds and hosted shares include fixtures.
Only public Expo config and `EXPO_PUBLIC_*` values belong in the preview.

- Each state starts a new document. For a single route, use different storage values per state.
  Seed `expo-sqlite/kv-store`, `expo-secure-store`, AsyncStorage 2 and MMKV 4 with strings, numbers or booleans.
  Each package and MMKV instance receives a separate copy as text. Storage lasts for one document.
  Use `expo.replace` for encrypted MMKV, other SQLite APIs or unsupported versions.
- Return a `Response` or a promise from `fetch`. Compare the URL pathname for relative requests.
  An absent answer or `undefined` blocks the request. An exception marks it as failed.
  Both cause `TypeError: Network request failed`. Component prototypes block all data requests.
- Proto also blocks XMLHttpRequest, WebSocket data connections, EventSource and beacons.
  Bundled assets, remote images, remote fonts and the Vite development socket can load.
- The device locale defaults to `en-US`. It affects `navigator.language` and `expo-localization`.
  Dates and numbers can use the browser language when the app omits a locale.

## Configure the preview

Set `expo: {}` in `proto.config.ts` for defaults. Proto ignores the app's Vite config and leaves Metro unchanged.

```ts
import { defineProtoConfig } from "@protohq/cli/config";

export default defineProtoConfig({
  title: "Inventory",
  expo: {
    css: "global.css",
    replace: { "inventory-bridge": "./proto/bridge.ts" },
  },
});
```

With Uniwind, Proto uses `global.css` if present. Keep paths inside the repository, relative to the config.
Match the exact import name and export the names the app imports. In a replacement, call
`prototypeState()` from `@protohq/cli/expo` for the state ID. It returns `null` outside Proto.
Restart `proto dev` after edits to the `expo` key. Changes to styles and replacement files update live.

The engine supplies gestures, safe areas, styles, color scheme and the Skia loader.
Add app providers such as fonts to `Canvas` in `proto.canvas.tsx` for component prototypes.
App code sees `Platform.OS` as `ios`. Proto selects `.ios`, then `.native`, then the plain file.
A lazy `require()` can load at startup. An app theme choice can override the gallery theme.

## Review and capture

- A comment records the visible route in `context.route`. Reuse its path and query with `--route` and its state with `--state`.
  For example, open the state with `proto url app --state item`. To inspect a different screen, append `--route "/item/43"`.
  Only app prototypes accept this flag. The same option applies to `proto screenshot`, `proto evidence` and `proto comments add`.
  Without it, these commands use the state route if present. Only the corresponding local MCP tools accept `route`.
- A link restores the route and state fixtures. It cannot restore typed text or other memory.
  If the route disappeared, check the fallback notice. Verify the visible screen before you resolve the thread.
  Check `target.sourceChain` for the owning view. An edit to a route dependency can invalidate the app approval and audit.
- Use **Device** to inspect native calls, replaced views and requests. **Approximate** means a visible native view has a placeholder.
  Check `device.opened` and `device.route` in `proto screenshot app --state item --json` for redirects.
  Check `device.truncated` before you assume the lists are complete. Pro access rules still apply.
- The gallery and captures default to Standard (402 × 874). Compact is 375 × 667. Large is 440 × 956.
  Use these widths for `audit.widths` and `proto audit run app --width 402`. App audit JSON includes the actual route in `cells`.
  Use PNG for Skia because HTML evidence can have an empty canvas.

## Limits and recovery

The preview cannot simulate native menus, haptics, the camera, Face ID, purchases or push messages.
External links do not open. Screen transitions and the back swipe are absent.
Proto shows its own error card instead of app error boundaries. It supports one layout per public path.
Android, tablets, landscape, native Storybook, Expo API routes and server components are outside this preview.

Run `proto check --json`. See the [error registry](errors.md) for exit codes.

| Code                                        | Action                                                                               |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| `not_a_vite_app`                            | Select the Expo app directory with `--app`.                                          |
| `expo_sdk_unsupported`                      | Upgrade to SDK 58 or newer. Init wrote no files.                                     |
| `expo_sdk_untested`                         | Check the preview on this newer SDK.                                                 |
| `expo_dependency_missing`                   | Run the reported install command.                                                    |
| `expo_engine_incompatible`                  | Use the reported package range or update the CLI.                                    |
| `expo_config_failed`                        | Correct the Expo config error.                                                       |
| `expo_css_missing` / `expo_replace_missing` | Correct the file path in `expo.css` or `expo.replace`.                               |
| `expo_prototype_in_routes`                  | Move the prototype outside `src/app`.                                                |
| `route_not_listed`                          | Check the state route against the inventory.                                         |
| `invalid_input`                             | Check the app prototype, route syntax and iPhone width.                              |
| `snapshot_too_large`                        | Reduce the largest file. Shares allow 10 MiB per file, 50 MiB and 5,000 files total. |

If the app shows no screen for 20 seconds, check its layouts and startup data.
If a native call needs an answer, replace the module in `expo.replace`.

## Check the iOS theme and back button

Check `ios.userInterfaceStyle` first, then `userInterfaceStyle` in the Expo config.
A fixed `light` or `dark` scheme controls `useColorScheme()`, the home indicator and automatic status bar icons.
With `automatic` or no setting, the preview follows the gallery theme.
An explicit `StatusBar` style controls the status bar icons.

The iOS preview accepts `BackHandler` subscriptions. You can remove a listener, but it receives no events.
`BackHandler.exitApp()` has no effect.
