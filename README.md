# Dooservice panel

The web panel of Dooservice: projects, environments, deployments, backups, consoles and
servers, on top of the [orchestrator](https://github.com/dooservice/orchestrator)'s API.

Angular 22 (standalone, signals, no zone.js), Tailwind 4 and
[spartan](https://www.spartan.ng) components, TanStack Query for the API's data, and the
texts of the shared [locales](https://github.com/dooservice/locales) repository.

## Running it

```sh
git submodule update --init
pnpm install
cp public/config.example.json public/config.json   # this installation's addresses
pnpm start                                          # http://localhost:4200
```

`public/config.json` is read when the app starts, so one build serves any installation:

| Key | What |
|---|---|
| `apiUrl` | The orchestrator's address |
| `natsWsUrl` | NATS over WebSocket, to follow jobs live |
| `releasesUrl` | Where agent installers are downloaded from |
| `mcpUrl` | The MCP endpoint shown to people connecting an AI agent |

## Checks

```sh
pnpm run check    # types, lint (no warnings) and the production build
pnpm test         # Vitest
pnpm run gen:api  # API_URL=https://api.example.com: types from the API's OpenAPI document
```

## Layout

```
src/app/
  extensions.ts  what a build adds by replacing this file (routes, menu items, cards); empty here
  core/       what every feature uses once: configuration, HTTP, session, live updates, i18n
  shared/ui/  presentational building blocks: spartan components with the panel's style
  features/<area>/
    index.ts  what other areas may use
    data/     the API calls of the area, as injectable classes
    domain/   models and the classes that hold the area's rules
    ui/       components that only draw: inputs in, outputs out
    pages/    routed screens that put data and ui together
```

Each screen is loaded on demand from its own route: `app.routes.ts` lists them all with
`loadComponent`, and a screen draws another area's components inside `@defer`. Which
queries a live notice refreshes is decided in one place, `core/live/notice-refresh.ts`.
Shared components are imported from their own file (`@shared/ui/button`), so a screen
only carries the ones it uses.

## Rules

The lint (`eslint.config.js`) enforces most of them.

- **One responsibility per file**: one class per file, named after what it does.
- **Behaviour lives in classes**: no module-level functions with logic and no regular
  expressions; validation uses zod (`zod/mini`) or plain string rules.
- **Components draw, services decide**: a `ui/` component never calls the API, injects a
  query or reads the router; it receives signals and emits outputs.
- **Areas stay apart**: an area reaches another one only through its public `index.ts`
  (`@features/<area>`), never into its folders.
- **Angular 22 as Angular writes it**: components are standalone and `OnPush` by default
  (never written), with signal inputs and outputs and the template control flow; services
  use `@Service()` and keep their state private, exposed read-only; types live in
  `*.model.ts`.
- **Nothing deprecated**: the lint refuses deprecated APIs.
- **No text in code**: every word a person reads comes from `locales`, in six languages,
  through the `translate` pipe.
- **No comments between code**: a class or a non-obvious member gets a docstring.
- **Dependencies**: only maintained ones that support this Angular version, never a
  deprecated one; `pnpm audit` stays clean.

## Deploying

The build in `dist/panel/browser` is static files plus `config.json`. `pnpm run deploy`
publishes it to Cloudflare Workers (`wrangler.jsonc`); any static host works the same way,
serving `index.html` for unknown paths.

When there is no `public/config.json`, `pnpm run build` writes it from the build variables
`API_URL`, `NATS_WS_URL`, `RELEASES_URL` and `MCP_URL`, and stops if one is missing. That is how a
hosted build such as Cloudflare Workers Builds gets its addresses.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md); vulnerabilities go to [SECURITY.md](SECURITY.md).

## License

Copyright (C) 2024-2026 Dooservice.

Licensed under the [GNU Affero General Public License v3.0 or later](LICENSE). The name and
logo are covered by the [trademark policy](TRADEMARK.md).
