# Network18 campaign planner

Standalone Next.js, React, and Tailwind frontend. No Payload, Figma backend, login, database server, or API keys are required.

## Run

Use the toolchain in `.mise.toml`, then run:

```sh
pnpm install
pnpm dev
```

The app listens on `$PORT`, or 3000 by default. `pnpm build` creates a production build and `pnpm start` serves it.

## Local data

Draft campaigns, brands, and creative files are stored in IndexedDB in the current browser. Saving a completed plan marks it Ready locally. It does not submit a booking or send files to Network18.

Saved work remains available after refreshing or reopening the same browser and origin. Clearing site data removes it; another browser or device has a separate workspace. Use Download plan to share or retain a text copy of a campaign. Original creative files remain available through their local preview links.

Digital creative sections follow the platforms selected in Targeting. With multiple platforms selected, each ad type has a separate upload for Mobile, Desktop, and/or Tablet. Files stay assigned to their platform when a draft is reopened; changing targeting preserves the saved files for platforms that are temporarily deselected.

The removal changes this application's code only; it does not delete data from any previously provisioned cloud backend.

## Checks

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm test:browser
```

Browser checks use the installed Google Chrome browser and start the production server when one is not already running.

The Figma lifecycle scripts remain available for importing or previewing this frontend in Make, but the application no longer depends on Figma services.
