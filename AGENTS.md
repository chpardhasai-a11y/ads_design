# Network18 campaign planner

This project is a standalone Next.js App Router + React + Tailwind CSS v4 frontend. It does not use Payload or require a Figma-managed backend.

## Source

- Application pages and client components live in `src/app/(frontend)/`.
- Campaign validation and inventory are in `src/lib/booking.ts`.
- `src/lib/local-workspace.ts` stores campaigns, brands, and creative files in browser IndexedDB.
- `src/lib/ad-creative.ts` owns creative-file validation and frontend asset types.

## Behavior

- Preserve browser-only persistence. Do not introduce accounts, cloud submission, or a backend unless the user requests a new integration.
- A completed plan is marked Ready locally. Do not describe local saves as bookings submitted to Network18.
- Explain that saved work belongs to the current browser and origin. Keep Download plan available.
- Store file blobs in IndexedDB, create object URLs for previews, and revoke them when previews are replaced or unmounted.
- Keep file-type, size, and content validation. Show actionable storage and quota errors.
- Do not remove or migrate any external cloud data when changing this frontend.

## UI

Use Tailwind utilities and the shared form components, colors, and spacing. Keep the desktop and mobile CTA bar outside the scrolling form. The root page should remain static.

## Development and verification

Use the toolchain in `.mise.toml` and pnpm. The app uses `$PORT` with a 3000 fallback. Run `pnpm test`, `pnpm typecheck`, and `pnpm build` for relevant changes. Verify draft save/reopen and creative preview/replacement in a browser when changing storage.

The `.figma/make/` lifecycle scripts support optional Make preview/import workflows. Preserve their names and executable permissions, the Next.js build output contract, and the provisioned preview-origin configuration. The standalone app must build and run without Figma backend environment variables.
