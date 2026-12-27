# React Native with Expo

Preview your Expo app in a browser with an iPhone layout. Open a screen, navigate to another screen and pin a comment there.

## Start the gallery

Use Expo SDK 58 or newer. Run these commands in the app directory.

```sh
bun add -d @protohq/cli
bunx proto login
bunx proto init --skills
bun install
bunx proto dev
```

Proto detects `expo` in `package.json`. If the app also has a Vite config, use `bunx proto init --expo --skills`.
This option preserves the Vite config. Proto supplies its own preview config and leaves Metro unchanged.

Init writes `proto.config.ts`, `proto.canvas.tsx`, a prototype, a design guide and ignore files.
It adds only missing development dependencies. Run the install command that Proto prints for Bun, npm, pnpm or Yarn.
With `--json`, read `dependencies` and `install`. A second init reports `skipped: true` and preserves your work.

| Package             | Version                                 |
| ------------------- | --------------------------------------- |
| `vite`              | `^8`                                    |
| `react-dom`         | Same as React                           |
| `react-native-web`  | `~0.21.4`                               |
| `vite-plugin-rnw`   | `0.0.13`                                |
| `@tailwindcss/vite` | Same as Tailwind CSS, only with Uniwind |

With `src/app`, the app also needs `expo-router` at `~58` and `react-native-safe-area-context`.
Without `src/app`, Proto creates a component draft in `src/drafts/welcome/index.proto.tsx`.
A root `app/` directory does not supply routes. Keep prototypes outside `src/app` so Expo Router ignores them.

## Open a screen with example data

Select **App** in the gallery. **First launch** starts at `/` and accepts the app's redirects.
Edit `src/prototypes/app.proto.tsx` to add a state for each screen under review.
This example assumes a route file at `src/app/item/[id].tsx`. Adapt the route, storage keys and API response to your app.

```tsx
import { definePrototype, type PrototypeProps } from "@protohq/cli";
import { ExpoApp, type ExpoFixtures } from "@protohq/cli/expo";

const item: ExpoFixtures = {
  storage: { session: "example" },
  locale: "en-US",
  fetch(request) {
    if (new URL(request.url).pathname === "/api/items/42") {
      return Response.json({ id: "42", name: "Notebook" });
    }
  },
};

export const meta = definePrototype({
  title: "App",
  states: [
    { id: "launch", label: "First launch" },
    { id: "item", label: "Item details", route: "/item/42?tab=notes" },
  ],
});

export default function App({ state }: PrototypeProps) {
  return <ExpoApp fixtures={state === "item" ? item : undefined} />;
}
```

Use one `ExpoApp` per prototype. Let it load routes and stores after it applies fixtures.
If you do not need fixtures, you can use `export { ExpoApp as default } from "@protohq/cli/expo";`.
A canvas or prototype that reads storage during import sees empty storage.
Each state starts a new document. For an app with one route, change storage values between states.

- Start a literal route with one slash. Include at most 1,000 characters after percent encoding.
  Use `route: "/"` to request the root explicitly. A state without a route covers no route.
- **Screens** lists pending routes from `src/app`. Copy a state entry and replace each dynamic parameter with a value.
  An explicit `routes` list replaces the automatic inventory. A hosted share omits pending routes.
- For a component, put a regular `*.proto.tsx` file beside the view. Add providers for fonts to `Canvas` in `proto.canvas.tsx`.
  Proto supplies safe areas, gestures, styles, the color scheme and the Skia loader.

The preview uses `ios.userInterfaceStyle` first, then `userInterfaceStyle` from the Expo config.
With `light` or `dark`, the app sets the scheme for `useColorScheme()`, the home indicator and automatic status bar icons.
With `automatic` or no setting, the preview follows the gallery theme.
An explicit `StatusBar` style controls the status bar icons.

The iOS preview has no hardware back button. You can register and remove a `BackHandler` listener.
It receives no events. `BackHandler.exitApp()` has no effect.

## Inspect requests and native views

**Use only example data.** Builds and shares include fixtures. Never include customer data or real credentials.
Proto reads the public Expo config and `EXPO_PUBLIC_*` variables for the preview.

Open **Device** to inspect requests. Return a `Response` from the fixture for each data request.
A relative URL uses the preview origin. Compare the pathname. An absent answer blocks the request.
An exception marks it as failed. Both give the app a network error.
Component prototypes block all data requests. Remote images and fonts can load.

Storage values can be strings, numbers or booleans. Each storage package and MMKV instance receives a separate copy as text.
Proto supports `expo-sqlite/kv-store`, `expo-secure-store`, AsyncStorage 2 and MMKV 4.
The device locale defaults to `en-US`. Dates and numbers can use the browser language if the app omits a locale.

**Approximate** marks a visible native view that Proto replaces with a placeholder.
If a native module needs a specific answer, map its exact import name to a replacement file in `proto.config.ts`.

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

Use `expo: {}` for defaults. With Uniwind, Proto uses `global.css` if it exists.
Keep file paths inside the repository, relative to the config. The replacement must supply the exports the app imports.
Call `prototypeState()` from `@protohq/cli/expo` in the replacement for the current state ID. Outside Proto it returns `null`.
Restart `proto dev` after changes to the `expo` key.

## Return to a comment

A comment saves the visible route in `context.route`. Use the original state for fixtures and the saved route for navigation.
For example, a reviewer can open item 43 from the state for item 42.

```console
$ proto url app --state item --route "/item/43"
```

Only app prototypes accept `--route`. Use it with `proto url`, `proto screenshot`, `proto evidence` and `proto comments add`.
Without this option, Proto uses the state route if present. The corresponding local MCP tools accept `route`.
Hosted MCP tools can return comment routes but do not accept that input.

The app can redirect to another screen. Check the frame notice and the visible route in **Device**.
A missing comment route opens the state route. A link cannot restore typed text or other memory.
App edits can invalidate approval and audit results for the whole app prototype.

## Preview limits

- Proto renders React Native Web with an iOS layout. Text can wrap differently on a phone.
  The preview has no simulator, Android mode, landscape mode or native screenshots.
- Compact is 375 × 667. Standard is 402 × 874. Large is 440 × 956.
  Captures default to Standard. Audits use all three widths by default. App audit JSON lists the actual route in `cells`.
- **Include current frame** and `proto evidence` preserve Skia drawings. Capture JSON includes `device` for Expo.
- **Include current frame** keeps local images and their tint colors. It rejects background images from other origins.
- Native menus, haptics, camera, Face ID, purchases and push messages do not run.
  External links stay closed. The preview omits transitions and the back swipe.
- Proto shows its error card for screen errors. It ignores the app's `ErrorBoundary` exports.
  If no screen appears for 20 seconds, check the layouts and fixtures.
- Proto uses the first layout for duplicate public paths. It excludes Expo API routes, server components and native Storybook stories.
  A lazy `require()` can load at startup. Only `fetch` accepts fixture responses.
- Static builds need no Metro server. [Hosted shares](hosted-share.md) allow 10 MiB per file, 50 MiB total and 5,000 files.

Run `proto check` for invalid paths, package versions and unlisted routes. See the [error registry](errors.md) and [configuration](configuration.md).
