# Outreach feature

Admin console UI for PR & Outreach: screens only. The server is part of `nq-backend-main` (`src/modules/outreach/`), under `/outreach/*` on the same API every admin page uses. Calls go through `adminFetch` (`src/services/http.js`), so the admin session is the only sign-in; `GET /outreach/me` says which outreach role this admin has, and 403 means outreach is off for them. Errors are `{ error, reasons? }`. Routes live at `/apps/outreach/*`; each page file in `src/pages/apps/outreach/` is one line that re-exports a screen from `modules/<name>`.

```
src/features/outreach/
  shell/        OutreachGate (loads /me, useOutreachUser().can(role)), OutreachShell (page frame + gate)
  api/          client.js (adminFetch wrapper, download, OutreachError, errorText), hooks.js (useOutreachQuery/Mutation/Refresh)
  lib/          format (words, fmtDate, money), safeUrl, status (statusTone, pipeline/channel constants, readiness, GATES), notify, scheduler
  components/   shared presentational pieces: Chip, Empty, ReadyCell, StatCard, ProgressBar, Notice, DataTable, RunPassButton, SettingsLink, field styles
  modules/
    agents/  today/  prospects/  drafts/  inbox/  queue/  campaigns/  paid/  social/  results/  playbook/  rules/  settings/  team/
      <Name>Screen.jsx   composes: fetch via hooks, hand data to components
      components/        pieces used only by this module
      hooks.js           this module's mutations and state hooks (where it has them)
      index.js           exports the module's screens
  index.js      shell + api only
```

## Rules

1. A screen reads as composition. No giant render functions; dialogs, tables, panels and forms go in the module's `components/`. Aim for files under ~150 lines.
2. Used by two or more modules: goes in `components/`, `lib/` or `api/`. Used by one: stays in that module.
3. Modules never import each other. Link across modules by URL (`/apps/outreach/...`). `structure.test.js` fails if one does.
4. Components take props and call callbacks. Fetching and writes live in the screen or the module's `hooks.js`. Exceptions are small self-contained dialogs and forms that call a hook from their module's `hooks.js`, and `RunPassButton`, which owns its one mutation.
5. Safety: never use `dangerouslySetInnerHTML` or `innerHTML` (drafts come from an AI, replies from outsiders). Every `href` built from data goes through `safeUrl`. Errors go through `notifyError`/`errorText`. Role gating uses `useOutreachUser().can(role)`; the server still enforces roles.
6. Adding a screen: create `modules/<name>/` with the screen and an `index.js`, add a one-line page, and add the folder name to the list in `structure.test.js`.

## Settings

`modules/settings/fields.js` is the list of everything the Settings tab can change, with its plain-language label. A new server setting needs a row there. Only an outreach admin can save. A save that could start real sending or open a launch gate asks first (`risksOf` in `form.js`). Secret keys are never edited here; the screen only shows whether the server has them.
