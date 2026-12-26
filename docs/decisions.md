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


## 2026-12-21: Outreach workspace (native screens, separate service)
- Sidebar: Growth & Comms > Outreach, a 14-tab workspace at `/apps/outreach/*` (Today, Prospects, Campaigns, Inbox, Review, Agents, Proposals, Send queue, Paid, Our social, Results, Playbook, Rules, Team). Code: `src/features/outreach/`.
- Data and rules live in the separate `nq-outreach` service, not in `nq-backend-main`. The admin only calls its HTTP API. Since 2026-12-22 that API is served by this app itself at `/api/outreach/*` (bundled `server/outreach/handler.js`, no second server); `NEXT_PUBLIC_OUTREACH_URL` is an optional override.
- Access: menu visibility follows the existing `nav_growth` permission (subject `admin-nav-outreach`). What a person can do inside follows their outreach role (viewer, marketer, approver, admin), enforced by the outreach server.
- Sign-in: the page sends the admin access token to `nq-outreach` (`/api/auth/admin-sso`), which verifies it with this API's `/user/me`. First use creates the outreach account by email. Falls back to an email and password form if the server has the bridge off.
- Needs on the outreach server: `ADMIN_API_BASE_URL`, `ADMIN_ORIGINS` (this app's origin).
- Structure: `src/features/outreach/` is organised by module (`modules/<screen group>/` with its own `components/` and `hooks.js`) plus shared `shell/`, `api/`, `lib/` and `components/`. Modules never import each other (enforced by `structure.test.js`); shared pieces move to the shared folders. See the README in that folder.
- Agents (added 2026-12-22): `modules/agents/` has Agents (`/apps/outreach/agents`), a run page (`agents/[id]`, polls every 2 s while running) and Proposals. Agents only look up and propose; they cannot send, approve or queue. Contact proposals need the person to tick that they opened the source page and saw the address; outlet and contact text from agents and the web is rendered as text only, links go through `safeUrl`. Drafts whose personal line an agent wrote show a notice, and Approve/Send stay disabled until a person confirms (`confirm-personal-line`). The prospect page can start the `prep` agent.
- Git ignore (2026-12-23): `.gitignore` used `agents/`, which also hid `src/features/outreach/modules/agents/` and `src/pages/apps/outreach/agents/` from git. Vercel then failed with `Can't resolve 'src/features/outreach/modules/agents'`. The ignore is now `/agents/` (repo root only).
- Shared MongoDB (2026-12-23): outreach uses the same Atlas databases as the product API (`netqwix_prod` / `netqwix_staging`). Collections are prefixed `outreach_*` in the bundled handler so product `users` is never written by outreach.
- Faster desk (2026-12-23): Today loads from one `/today` response that already includes config and stats. A saved outreach session paints the screen immediately while `/me` refreshes in the background. Queries stay fresh for 60s and do not refetch on window focus.

## 2026-12-24: Outreach lives entirely in the admin
- The `nq-outreach` repo is retired. Its server source, tests and docs moved to `server/outreach/`; the admin build compiles them. There is no generated `handler.js` and nothing to rebuild elsewhere.
- The standalone server, its old dashboard page, the EC2 deploy scripts, the demo and the smoke scripts were not carried over. `NEXT_PUBLIC_OUTREACH_URL` is gone.
- `npm test` now runs the outreach server tests too; `npm run typecheck:outreach` type-checks them.
- Same database collections, same settings names and same API paths as before. The 2026-12-21 entry above describes the earlier arrangement.

## 2026-12-24: Outreach server moves to nq-backend-main; the admin keeps the screens
- Replaces the earlier 2026-12-24 entry above. The server now lives in `nq-backend-main/src/modules/outreach/` and is served under `/outreach/*` on the product API. `server/outreach/`, `src/pages/api/outreach/` and the server-only packages are gone from this repo, so the admin needs no database or outreach keys.
- One sign-in: screens call the API with `adminFetch` like every other page. The outreach token, password sign-in and admin SSO bridge are removed. `GET /outreach/me` returns the role (viewer, marketer, approver, admin); 403 means outreach is off for that admin.
- Team no longer creates accounts or passwords. It pre-sets a role for an existing NetQwix admin's email.
- New tab `/apps/outreach/settings`: the former server settings (sending, launch approvals, AI, agents, team default, social IDs). Only an outreach admin can save; turning on real email, automatic sending or a launch gate (or resetting one to its default) asks for confirmation. Secret keys stay on the server.
- Automatic sending is the `SCHEDULER_ENABLED` switch on that tab. "Run a pass now" is unchanged.
- Prospects has "Load starter list" (`POST /outreach/outlets/import-seed`).

