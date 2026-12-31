# NetQwix Admin

The staff console. Support, finance, content, and ops use it to look up a person, move a refund, publish a page, and see whether the platform is healthy. Trainees and coaches never sign in here. Their site is `netqwix_frontend_v2`. Their phones run `nq-mobile`.

Every action is an API call to `nq-backend-main`. This app holds no database. A permission the UI hides is still enforced on `/admin`.

[Why](#why) · [Install](#install) · [What you get](#what-you-get) · [How it works](#how-it-works) · [Rules](#rules) · [Stack](#stack) · [Docs](#documentation)

## Why

The customer apps are built for one person booking a lesson. Staff work is a different shape: search every user, open one record and see lessons, clips, plans, and reviews together, approve a coach, edit the legal pages the website renders, and watch money that is still in escrow.

That work is this repo. It is internal. Production registration of new admins stays off. People are invited.

## Install

Node 20 or newer. The customer site already uses port 3000, so this app runs on **3001**.

```sh
cp .env.example .env.local
npm install
npm run dev -- -p 3001     # http://localhost:3001
```

`.env.example` lists the public variables. `.env.development` is the local file the deploy matrix expects to point at the staging API (`https://api-netqwix.online`). Override `NEXT_PUBLIC_API_BASE_URL` to `http://localhost:8000` when the API is on this machine.

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | API origin. Unset in development resolves to the staging API. Production builds resolve to `https://api-netqwix.com`. |
| `NEXT_PUBLIC_WEB_APP_URL` | Customer site, for "open on the web" links from CMS. |
| `NEXT_PUBLIC_S3_BASE_URL` | Media CDN. Production `https://data.netqwix.com`, staging `https://data-staging.netqwix.com`. |
| `NEXT_PUBLIC_ADMIN_REGISTER_ENABLED` | Must stay `false` on production. Admins are invited. |
| `NEXT_PUBLIC_ADMIN_MFA_NOTICE` | Soft MFA prompt in the UI. Enforcement is the API's `ADMIN_MFA_REQUIRED`. |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Same web OAuth client as the customer site. The admin origin has to be allowed on that client. |
| `NEXT_PUBLIC_SENTRY_DSN` / `NEXT_PUBLIC_LOGROCKET_APP_ID` | Optional. Sentry org and project id are for deep links from a user record, not secrets. |

`NEXT_PUBLIC_*` is inlined at build time. Restart the dev server after a change.

### Checks

```sh
npm test
npm run test:payment-flow
npm run lint
```

There is no local database to seed. Sign in with an admin account on the API you pointed at.

## What you get

### People

Trainees, coaches, subscribers, and a user record (`apps/users/[id]`) with lessons, plans, reviews, and clips. Trainer verification, trainee account reviews, and account deletions. Admin roles (CASL on the client, `adminPermission` on the API).

### Money

Finance home, disputes, Connect payouts, pricing (lesson split, surge, locker plans, simulator, cancellation policy), package credits, points, promo codes, referrals. The console displays and requests. Stripe state still changes on the API when the webhook arrives.

### Lessons and trust

Bookings, live lessons and their history, call diagnostics, library submissions, the published library, clip taxonomy. Support inbox, product feedback, concerns, and legacy tickets.

### The site the customers see

CMS hub, blog, FAQ, legal publish, tips, banners, careers and applications, broadcasts. A preview strip shows the banner or tip before it is saved. The customer web reads the published document from the API. It does not read this repo.

### The platform

Ops (jobs, events, load tests, live-lesson logs), failed jobs, audit logs, platform health, KPIs, growth, feature flags, integrations, alerts, and delivery. Load tests from this UI call the API's admin load-test routes. They require an admin session, the settings permission, and a typed confirmation. They do not require a load-test secret in this app.

## How it works

```mermaid
flowchart LR
  Staff[Staff browser · :3001] -->|HTTPS Bearer| API["nq-backend-main /admin"]
  API --> DB[(MongoDB)]
  API --> ST[Stripe]
  Web[Customer web] -->|reads published CMS| API
```

Entry is `src/pages/_app.js`. Routes are the Pages Router: `src/pages/login`, `src/pages/apps/*`. Feature code lives in `src/features/<area>` and talks to the API through the existing Redux and React Query clients. Do not add a second HTTP stack.

| Path | What it is |
|---|---|
| [`src/pages/`](src/pages) | Next.js pages. Auth screens at the top level. Staff tools under `apps/`. |
| [`src/features/`](src/features) | `users`, `finance`, `pricing`, `bookings`, `cms`, `live-lessons`, `ops`, `support`, `growth`, and the rest. |
| [`src/components/admin/`](src/components/admin) | Shared table, filter bar, empty state, confirm dialog, CMS editors. |
| [`src/components/user360/`](src/components/user360) | The single-user view. |
| [`src/@core/`](src/@core) | Theme and layout shell that shipped with the original admin template. |
| [`src/utils/vercelEnv.js`](src/utils/vercelEnv.js) | Picks API, web, admin, and CDN origins from `VERCEL_ENV` when the public env var is unset. |

| Environment | This console | API |
|---|---|---|
| Local | `http://localhost:3001` | Staging, unless `.env.local` overrides it |
| Staging | `https://admin-staging.netqwix.com` | `https://api-netqwix.online` |
| Production | `https://admin.netqwix.com` | `https://api-netqwix.com` |

The production admin host is the one `resolveAdminPublicOrigin()` returns for `VERCEL_ENV=production`.

## Rules

| Rule | Where it is enforced |
|---|---|
| **Staff only** | Login hits the admin auth routes. Customer accounts do not get a session here. |
| **The API is the permission** | CASL hides navigation. `requireAdminPermission` on the API is what rejects the call. |
| **No self-serve admins in production** | `NEXT_PUBLIC_ADMIN_REGISTER_ENABLED=false`. |
| **MFA is server-side** | The notice flag is a nag. `ADMIN_MFA_REQUIRED` on the API is the gate. |
| **JavaScript, Pages Router** | This repo is Next.js 14 and JavaScript. Match the files next to the one you are editing. Do not port the customer app's App Router TypeScript into a page here. |
| **Public env only** | Same rule as the other clients. No Stripe secret, no Mongo URL, no JWT secret in this repo's env. |

## Stack

- **Next.js** 14.2, Pages Router, **React** 18. **JavaScript**, not TypeScript.
- **MUI** (the `@core` theme) plus **Tailwind** 3 and Radix on newer screens.
- **Redux Toolkit**, **TanStack Query**, **TanStack Table**.
- **CASL** for client ability checks.
- **Sentry**, **LogRocket**, **Microsoft Clarity** when configured.
- **Vitest** for tests.
- Package version **2.1.0**.

## Documentation

This repo has no `docs/` tree. The contracts it depends on live with the API:

- Permissions and admin routes: `nq-backend-main/src/modules/admin`
- Payments: `nq-backend-main/docs/runbooks-and-ops/SANDBOX_PAYMENT_FLOW.md` and `docs/briefs-and-business/NETQWIX_PAYMENTS_CEO_BRIEF.md`
- CDN URLs the CMS writes: `nq-backend-main/docs/runbooks-and-ops/CLOUDFLARE_CDN_OPS.md`
- Env resolution: [`src/utils/vercelEnv.js`](src/utils/vercelEnv.js)
- Deploy matrix check: [`scripts/verify-deploy-matrix.sh`](scripts/verify-deploy-matrix.sh)

Customer web README is in `netqwix_frontend_v2`. API README is in `nq-backend-main`. App README is in `nq-mobile`.

## Licence

Private (`"private": true` in `package.json`). Not licensed for reuse.
