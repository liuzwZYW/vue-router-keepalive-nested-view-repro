# vue-router + KeepAlive + Transition nested RouterView repro

Minimal reproduction for a nested `<RouterView>` inside a kept-alive route
continuing to react to route changes while the route is being left (or is
deactivated).

When the root `<RouterView>` is wrapped in `<Transition>` + `<KeepAlive>`, the
cached layout of route A re-renders its nested `<RouterView>` with route B's
child component during A's leave transition. Because the layout passes its own
route param (`pa`) down to the child view, route B's child (`PageB1`) is rendered
without its required `pb` prop and Vue logs:

```
[Vue warn]: Missing required prop: "pb"
  at <PageB1 onVnodeUnmounted=fn ...>
  at <RouterView>
  at <LayoutA onVnodeUnmounted=fn ...>
  at <KeepAlive>
  at <BaseTransition ...>
  at <Transition name="fade">
  at <RouterView>
  at <App>
```

While the transition runs, the DOM contains both:

```
Layout A | Page B1 (pb = )      <- stale cached tree, re-rendered with B's child
Layout B | Page B1 (pb = 2)     <- new route tree
```

## Versions

Tested (reproduces on all of them):

| vue | vue-router | Result |
| --- | --- | --- |
| 3.6.0-rc.18 | 5.7.1 | `Missing required prop: "pb"` |
| 3.5.47 | 5.7.1 | `Missing required prop: "pb"` |
| 3.6.0-rc.18 | 4.6.5 | `Missing required prop: "pb"` |
| 3.5.47 | 4.6.5 | `Missing required prop: "pb"` |

## Files

- `src/App.vue` — root `<RouterView>` with `<Transition name="fade">` and `<KeepAlive>`
- `src/router.js` — `/a/:pa/a1` (`LayoutA` → `PageA1`) and `/b/:pb/b1` (`LayoutB` → `PageB1`)
- `src/views/LayoutA.vue`, `LayoutB.vue` — nested `<RouterView v-slot>` forwarding their own route param
- `src/views/PageA1.vue`, `PageB1.vue` — child pages with a required prop (`pa` / `pb`)

## Steps

```bash
npm install
npm run dev
```

1. Open `http://localhost:5199/a/1/a1`.
2. Click the "B / b/2/b1" link (or navigate from `/a/1/a1` to `/b/2/b1`).
3. Watch the console: `[Vue warn]: Missing required prop: "pb"`.

Or run the headless check (uses `playwright-core` with a local Chromium;
override via `CHROMIUM_PATH` if needed):

```bash
npm run verify
# exits with code 1 and prints the captured warning
```

## Expected / Actual

- Expected: the leaving (cached) `LayoutA` keeps its own child (`PageA1`, with
  `pa = 1`) while its leave transition runs; no `pb` warning.
- Actual: the cached `LayoutA` renders route B's child `PageB1` with `pb =
  undefined` during the transition, producing the missing-prop warning.

## Notes

- **`KeepAlive` is required.** With `<Transition>` only (no `<KeepAlive>`) there
  is no warning and the leaving `LayoutA` stays frozen with `PageA1`. With
  `<KeepAlive>` only (no `<Transition>`) the warning still occurs because the
  deactivated `LayoutA`'s nested `RouterView` still updates to the new route.
- This can also be seen visually without props: putting `props: true` on the
  child routes makes the stale `LayoutA` render `PageB1` with `pb = 2` during
  its leave transition (no warning, but the wrong component is shown).
- Related issues in `vuejs/router`: #1701 (open, "View Component unnecessarily
  updates when child route changes"), #626 (open, KeepAlive + nested routes),
  #2679 (closed as duplicate of #626; maintainer's comment: "it's just how keep
  alive works").
- Workaround observed here: make `KeepAlive` not cache the leaving layout
  (e.g. `include="LayoutB"`). Then the old layout is not cached, stays frozen on
  `PageA1` during the leave transition and no warning is logged — at the cost of
  not caching `LayoutA`.
