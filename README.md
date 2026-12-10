# linked-me Admin

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Angular Material](https://img.shields.io/badge/Angular_Material-22-757575?logo=angular&logoColor=white)
![Railway](https://img.shields.io/badge/deploy-Railway-0B0D0E?logo=railway&logoColor=white)

Interface d'administration pour la plateforme linked-me.

## Table of contents

- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Tests](#tests)
- [Configuration](#configuration)
- [Architecture](#architecture)
- [Features](#features)
- [Internationalisation](#internationalisation)
- [Deployment](#deployment)
- [Git flow](#git-flow)

## Getting started

### Prerequisite

- Node.js 24+

> **macOS < 14**: the native Sass compiler (`sass-embedded`) requires macOS 14+ and hangs silently on older versions.
> Set `NG_BUILD_SASS_EMBEDDED=false` (e.g. in `~/.zshrc` and in your IDE run configuration) to use the JavaScript Sass compiler instead.

### Installation

```bash
npm install
```

### Configuration

The app loads its runtime configuration from `public/config.json` at startup (via `provideAppInitializer`).

| Key                | Description                                                           |
| ------------------ | --------------------------------------------------------------------- |
| `apiUrl`           | Base URL of the linked-me API                                         |
| `turnstileSiteKey` | Cloudflare Turnstile site key                                         |
| `returnUrlOrigins` | Comma-separated origins allowed as `returnUrl` after sign-in          |
| `planningUrl`      | URL of the Planning app, linked from My apps (card hidden when empty) |
| `motditUrl`        | URL of the Mot Dit app, linked from My apps (card hidden when empty)  |

In development, `public/config.json` is committed with a local fallback value and ignored from git tracking:

```bash
git update-index --assume-unchanged public/config.json
```

In production, `config.json` is generated at container startup from environment variables (see [Deployment](#deployment)).

### Run

```bash
# Development server
npm start

# Production build
npm run build
```

## Scripts

| Script                  | Description                                  |
| ----------------------- | -------------------------------------------- |
| `npm start`             | Start dev server (`ng serve`)                |
| `npm run build`         | Production build                             |
| `npm run watch`         | Build in watch mode (development)            |
| `npm test`              | Run unit tests (Vitest, watch mode in a TTY) |
| `npm run test:ui`       | Run unit tests with the Vitest UI (browser)  |
| `npm run test:coverage` | Run unit tests once with a coverage report   |
| `npm run lint`          | Run ESLint                                   |

## Tests

Unit tests run with [Vitest](https://vitest.dev/) in a [jsdom](https://github.com/jsdom/jsdom) environment, through the Angular CLI (`@angular/build:unit-test`).

- Spec files (`*.spec.ts`) live next to the file they test.
- `src/test-setup.ts` is loaded before every spec (stubs browser APIs missing in jsdom, e.g. `matchMedia`).
- The app is zoneless: use `await fixture.whenStable()` and `TestBed.tick()` instead of `fakeAsync`, and Vitest fake timers for debounces.
- Coverage covers every file under `src/app` (not only the ones loaded by tests); the HTML report is written to `coverage/linked-me-admin/index.html`.

## Architecture

```
src/
├── app/
│   ├── core/               # Global services and guards
│   │   ├── guards/         #   Auth & permission guards
│   │   ├── interceptors/   #   Auth interceptor (credentials, session refresh)
│   │   └── services/       #   Auth, AppConfig, Theme, Profile, i18n loader
│   ├── features/           # Lazy-loaded features
│   │   ├── auth/           #   Authentication pages
│   │   ├── audit/          #   Audit logs (/admin/audit)
│   │   ├── my-apps/        #   My apps
│   │   ├── errors/         #   Error pages (401, 403, 404, WIP)
│   │   ├── profile/        #   User profile (/me)
│   │   ├── roles/          #   Roles management (/admin/roles)
│   │   ├── tasks/          #   Scheduled tasks (/admin/tasks)
│   │   └── users/          #   Users management (/admin/users)
│   ├── layouts/            # Shell layouts (public / private)
│   └── shared/             # Shared components, directives, models, API services, utils
├── styles/
│   └── themes/             # Angular Material 3 theme (SCSS)
└── public/
    ├── config.json         # Runtime config (dev fallback)
    └── i18n/               # Translation files (fr, en)
```

## Features

### Authentication

Full auth flow backed by the linked-me API:

| Page            | Route                   |
| --------------- | ----------------------- |
| Login           | `/auth/login`           |
| Register        | `/auth/register`        |
| Verify email    | `/auth/verify-email`    |
| Email confirmed | `/auth/email-confirmed` |
| Forgot password | `/auth/forgot-password` |
| Reset password  | `/auth/reset-password`  |

Sessions rely on HttpOnly cookies set by the API (`withCredentials` on every API request, no token stored by the front). Requires linked-me API ≥ 3.0.0.

### Error pages

| Page             | Route  |
| ---------------- | ------ |
| 401 Unauthorized | `/401` |
| 403 Forbidden    | `/403` |
| 404 Not Found    | `/**`  |
| Work in progress | `/wip` |

### My apps

| Page    | Route   |
| ------- | ------- |
| My apps | `/apps` |

`/` redirects to `/apps`.

### Mon compte

Protected routes — requires `realm:profile` permission.

| Page                               | Route |
| ---------------------------------- | ----- |
| Profile (info, password, sessions) | `/me` |

### Admin

Protected routes under `/admin` — each section requires its own realm permission.

| Section    | Route          | Permission    |
| ---------- | -------------- | ------------- |
| Users      | `/admin/users` | `realm:admin` |
| Roles      | `/admin/roles` | `realm:admin` |
| Audit logs | `/admin/audit` | `realm:audit` |
| Tasks      | `/admin/tasks` | `realm:task`  |

## Internationalisation

The app uses [Transloco](https://jsverse.github.io/transloco/) for i18n. Translation files are located in `public/i18n/`:

| File      | Language |
| --------- | -------- |
| `fr.json` | French   |
| `en.json` | English  |

API error codes returned by the server (e.g. `auth.login.invalid_credentials`) are mapped directly to translation keys under the `api.*` namespace.

## Deployment

Deployed on **Railway** via push to `master`.

The app is served as a static bundle behind **Nginx** inside a Docker container (multi-stage build).

At container startup, `docker-entrypoint.sh`:

1. Injects `$PORT` into the Nginx config
2. Generates `public/config.json` from environment variables

| Variable             | Description                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `API_URL`            | Base URL of the linked-me API                                                                                |
| `PORT`               | Port Nginx listens on (injected by Railway)                                                                  |
| `RETURN_URL_ORIGINS` | Origins of the apps allowed to send users here to sign in (comma-separated, exact: `https://app.gasquez.fr`) |
| `PLANNING_URL`       | URL of the Planning app, linked from the My apps card shown to users with `realm:planning`                   |
| `MOTDIT_URL`         | URL of the Mot Dit app, linked from the My apps card shown to users with `realm:motdit`                      |

The API must be on the same site as the front (e.g. `linked-me-admin.gasquez.fr` → `linked-me-api.gasquez.fr`): the session cookies are `SameSite=Strict`, so a `*.up.railway.app` API URL would not work.

Nginx sends a `Content-Security-Policy` header on `index.html`; `connect-src` is filled with `API_URL` at startup. Critical CSS inlining is disabled in the production build so that no inline script is needed. When adding a third-party script, font or API, update the policy in `nginx.conf`.

### Sign-in from another app

An app on the same site sends signed-out users to `/auth/login?returnUrl=<url>`; they come back to `<url>` once signed in, or straight away if already signed in. Requirements:

- the app origin is listed in `RETURN_URL_ORIGINS` (any other `returnUrl` is ignored: the user lands on My apps) and in the API allowed origins;
- the app calls the API with credentials (`withCredentials` / `credentials: 'include'`): the session cookies belong to the API host, so they are shared by every app calling it;
- the app refreshes the session itself (`POST /auth/refresh` on a 401 without `code`).

## Git flow

- `master` — production (protected, merge via PR only)
- `develop` — integration
- `feature/*` — feature branches from develop

Branch protection rules:

- `master`: PR required, CI must pass, branch must be up to date before merging
- `develop`: PR required, CI must pass

Merge strategy: feature → develop via **squash merge**, develop → master via **merge commit**.

CI pipeline:

- **All branches**: unit tests
- **`develop`**: lint
- **`master`**: production build

## Release workflow

Steps to release a new version to production:

**1. Bump the version on `develop`**

```bash
git checkout develop
git pull origin develop
npm version patch --no-git-tag-version   # or minor / major
git add package.json
git commit -m "chore: bump version to x.y.z"
git push origin develop
```

Use `patch` for bug fixes, `minor` for new features, `major` for breaking changes.

**2. Open a PR from `develop` → `master` and merge (merge commit)**

**3. Tag `master`**

```bash
git checkout master
git pull origin master
git tag vx.y.z
git push origin vx.y.z
```

**4. Resync `develop` with `master`**

```bash
git checkout develop
git pull origin master --no-rebase
git push origin develop
```

**5. Create a GitHub Release** from the tag `vx.y.z` via the GitHub UI.

## Author

**Christophe Gasquez** — [GitHub](https://github.com/ChristopheGasquez)
