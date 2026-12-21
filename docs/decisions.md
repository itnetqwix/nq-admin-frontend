# nq-admin decisions

## 2026-12-21 — Theme, shell and routing rebuild (branch `feat/admin-rebuild`)

**Theme**
- `src/theme/tokens.js` is the only place colours are defined, one value per mode. Tailwind colours resolve to `--nq-*` variables, so opacity modifiers (`bg-accent/15`) work.
- Preference is Light / Dark / System, stored in localStorage `nq-admin-theme`. A pre-paint script in `_document` applies it, so there is no flash.
- The theme is browser-local. The backend `PUT /admin/me/preferences` accepts only `nav_favorites` and `log_filter_presets`, and always rejected `theme_mode`.
- Auth screens are intentionally always dark (`data-theme='dark'` scope in `OpsAuthShell`). CMS preview frames scope their own `data-theme`.
- `ops.ink` is near-white in dark mode. Use `ops.emphasis` / `ops.onEmphasis` for filled "strong" buttons and selected pills.
- `muiBridge` compiles nested `sx` selectors (`&:hover`, `& .child`, `@media`) into real CSS. Its removal (310 files) is a separate migration.

**Shell**
- `src/app-shell/` holds Sidebar (collapsible groups, icon rail), Topbar, UserMenu, WorkspaceTabs, command palette, NoAccess and ErrorState.
- Deep routes highlight their owner through the longest-path match in `navActive.js`.

**Routing**
- Only `next.config.js` redirects `/` to `/home`.
- `returnUrl` goes through `safeReturnUrl` (in-app paths only; no `//`, schemes or auth routes).
- `/mfa-enroll` and `/reset-password` are top-level. The old `/pages/*` URLs are 308 redirects that keep the query, so existing reset emails still work.
- Unknown routes give an in-shell 404. Forbidden routes give an in-shell no-access page. `/apps/settings` uses the `admin-self-service` subject, which every admin has.
- Retired ops pages redirect to `/apps/ops?tab=…`.

**Guards**: `src/theme/noRawColors.test.js` fails on raw colour literals in `app-shell`, `components/ui` and `design-system`. `routeRegistry.test.js` checks that every nav path has a page and an ACL subject.
