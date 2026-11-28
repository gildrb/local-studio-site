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
