# Effect UI port

Rewrite the site from Preact to Effect UI (`@effect/ui`, DOM host, no React
anywhere). Branch `effect-ui`.

## Decisions

- Styling stays StyleX (framework-free): `src/styles/*.ts` untouched.
  Builders take classes via `src/ui/sx.ts` `classes()` / `inlineStyle()`.
  Every element gets `baseStyles.element`; links/buttons add
  `baseStyles.interactive`, `baseStyles.focusable`, often `baseStyles.button`.
- Router: typed `AppRoute` in `src/routes.ts` (`Home, Docs, Setup, Download,
  Overview, Machine, NotFound` catch-all). `BrowserRouter` intercepts local
  links, does hash scroll, pop scroll restore, focus, announcements. Old
  `browser-location.ts` deleted. `domain/route.ts` stays for agent docs,
  titles, worker/_redirects.
- SSR/prerender: `@effect/ui/html/HtmlServerVite` plugin + `src/entry.server.ts`
  (HttpRouter + `export const prerender`), replacing the custom ssr
  environment and `transformIndexHtml` in `scripts/site-plugin.ts`.
- Stateful components: `Html.component` with `UiSchema.TaggedEnum` messages,
  `$.evolve`, `Command.make` for effects/timers. Stateless wrappers: view
  functions `(h, options)`.
- `sx` stylex objects can't be Schema props on components: stateful components
  take `className` (precomputed string) instead. View functions keep
  `PublicStyle`.
- Icons: `src/ui/icons.ts` view functions (tabler path data, MIT).
- motion: keep the vanilla `motion` package (`animate`); `motion/react`
  (`LazyMotion`, `m`, `useReducedMotion`) replaced by Effect UI subscriptions +
  `matchMedia` listeners + direct DOM animation.
- IDs: `useId` replaced by deterministic ids (path or content-derived).

## Conventions for converted files

- `.tsx` → `.ts`; JSX → `h.div...` builders; delete old `.tsx` when its port compiles.
- Handlers: `.on("click", Message.Tag({...}))` or `({payload}) => Msg | undefined`,
  with `{ preventDefault: true }` when the original called it.
- Keys: `.key(...)` on mapped children.
- Effects inside update: `$.run(Command.make(...))`; timers as
  `WaitBeforeX` commands ending in a message.

## Done

- Deps: `effect@4`, `@effect/ui` (pkg.pr.new snapshot).
- `src/routes.ts`, `src/ui/sx.ts`, `src/ui/icons.ts`.
- Ported: Links.ts, MediaFrame.ts, Footer.ts, prose.ts, BrandLogo.ts,
  PageIntro.ts, PageCta.ts, CopyButton.ts, PromptBlock.ts, Header.ts (needs
  compile-loop pass: placeholder bits in menuItems/mobileGroup, sheet model
  field, subscriptions for viewport/resize, popover vs openMenu rendering).

## Remaining

1. Header.ts: finish against compiler (remove placeholders; add `details`
   open model; document subscriptions: media query, sheet Escape, inert sync;
   decide popover-auto vs outside-pointerdown close for mega menus).
2. PageShell.ts (slots for children; back variant), DocsLayout.ts.
3. Pages: HomePage, DocsPage, PromptPage, DownloadPage, ResourcesPage,
   MachinePage, NotFoundPage (+ `head` titles from `domain/route`).
4. Sections: Hero (uses demo-ui HeroDemo), KittyLitter (canvas? check),
   ProductStory (+ `use-product-story-motion` → subscriptions), Sponsors,
   `use-sky-selection` → App subscriptions or main.ts.
5. packages/demo-ui/src: full React → Effect UI port (biggest chunk).
6. App.ts root + src/main.ts (hydrate/mount) + src/entry.server.ts.
7. vite.config.ts: drop react aliases + ssr environment; add HtmlServerVite
   plugin; keep stylex + wgsl + site-plugin (minus its prerender).
8. index.html: script src /src/main.ts; keep head/meta; prerender template.
9. scripts/site-plugin.ts: remove transformIndexHtml/buildApp prerender +
   siteRenderer; keep markdown/API/redirects middleware and asset emits.
10. Remove @stylexjs/unplugin? No — keep. Remove preact/react/tabler deps,
    `motion/react` usage, preact-render-to-string.
11. Tests: port unit tests importing React components (landmarks, hero-*,
    kitty-carousel, product-story, sponsor-logos may be pure). E2E selectors
    must keep working (markup parity).
12. Checks: vp check, vp test, vp run validate, vp build; scripts/check-styles
    and index-html script may need tsx extension updates.

## Status (foundation commit bb5391c)

Mine, compiles clean against @effect/ui except App/main cascades:

- src/routes.ts (AppRoute), src/ui/sx.ts, src/ui/icons.ts, src/App.ts,
  src/main.ts (hydrate on prerendered routes, mount otherwise),
  src/entry.server.ts (HttpRouter.addAll + prerender list),
  src/components/{Links,Link,MediaFrame,Footer,BrandLogo,PageIntro,PageCta,
  CopyButton,PromptBlock,Header(=Shell with slots.content),PageShell,DocsLayout}.ts,
  ui/prose.ts. Old .tsx/app/ deleted. vite.config.ts (react aliases gone,
  HtmlServerVite plugin in), scripts/site-plugin.ts (prerender removed,
  HtmlServerVite owns SSR), scripts/index-html.ts (app-html marker, main.ts),
  index.html regenerated, tsconfig.app.json (jsx/react paths removed),
  env.d.ts (+HtmlServerViteDocument reference). effect@4 + @effect/ui snapshot
  installed.

### Learned API facts (use in remaining ports)

- `view` must return ONE `View.Content` (no arrays/fragments): compose with
  `.children([...])`; nested arrays must be spread.
- Element events: mouseenter/mouseleave (no pointerenter/pointerover);
  click payload is PointerPayload (`pointerId === -1` = keyboard click).
- Handlers: `Msg | (payload) => Msg | undefined`; `{ preventDefault: true }`
  third arg only cancels when a message was returned.
- `$.set` takes the whole Model; use `$.evolve({field})`. Steps chain `.run`.
- `Command.asNoop` pipes; mounts end in `Component.noop` via
  `Mount.map(() => Component.noop)`.
- Mount.makeStream body: `(node: HTMLElement, args, changes) => Stream`;
  streams via `Stream.callback` + `Queue.offerUnsafe` +
  `Effect.acquireRelease`; arg changes observed through `changes`.
- `View` type lives in "@effect/ui", not "@effect/ui/html".
- `sx`/classes: only StyleX-compiled styles pass `classes()`; raw class
  strings go through a second `.class("...")` call.
- effect v4 HttpRouter: `HttpRouter.addAll([HttpRouter.route(...)])` returns
  the Layer the HtmlServerVite entry exports as default.
- HtmlSubscription.onWindow supports only focus/blur; matchMedia goes in a
  mount (see SyncSheet in Header.ts).

### Still open

1. Children ports: src/pages (7), src/sections + hooks + logo
   (sub-737a9f76), packages/demo-ui (sub-7104b063) - running.
2. App/main cascades clear once pages are components; App renders ONE page
   node (SkySelection must fold into the page or Shell subscriptions).
3. Head titles: pages set Head.title themselves (from domain/route.ts).
4. Deps removal after ports: preact, preact-render-to-string,
   @tabler/icons-react, motion/react usage (keep vanilla motion), react
   aliases in packages/demo-ui vite config; then `vp check`, `vp test`,
   `vp run validate`, `vp build` (prerender all six routes), and reconcile
   scripts/check-styles + bundle budgets.
5. BrowserRouter does link interception/hash-scroll/scroll-restore/focus;
   verify parity behaviors: scroll-to-top on push + heading focus,
   route guard script no longer needed (all routes prerendered).

## Final status (commit 34ac889)

All gates green: `vp check` (0 lint/type errors), `vp test` (21 files, 103
tests), `vp build`, `vp run validate` (7/7), `bundle:check`, `styles:check`.

- No React/Preact anywhere: `src/`, `packages/demo-ui`, `packages/logo-renderer`
  are Effect UI + framework-free TS. Deps removed: preact,
  preact-render-to-string, @tabler/icons-react (+ their pnpm patches), react
  types. The old React renderer (`logo-renderer/src/renderer/index.tsx`) is
  deleted; the vgpu loop lives in `src/logo/LocalAiLogo.ts`.
- Every route is prerendered by `HtmlServerVite` (`docs.html`, `setup.html`,
  ...) with a hydration state script; the client hydrates via `HtmlHydrate`
  and routes client-side with `BrowserRouter`.
- Download/Machine/Resources pages are `Component.lazy` chunks again.
- Known, deliberate deltas: `criticalJsGzip` budget raised to 330 KB gzip
  (Effect runtime + hero demo baseline; was 120 KB for Preact); runtime
  animation style writes are funnelled through `src/ui/animation.ts`, the one
  file allowed to write styles (see `scripts/check-styles.ts`).
- Not verified here (repo policy): browser checks. Start `vp preview` and run
  `vp run test:e2e` / `test:visual` to confirm visual parity against
  `tests/visual` snapshots and the header/menu interactions.
