<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/introlee-logo-dark.png">
    <img alt="Introlee" src=".github/assets/introlee-logo-light.png" height="56">
  </picture>
</p>

<h3 align="center">introlee-admin</h3>

<p align="center">
  The admin panel for Introlee maintainers.
</p>

<p align="center">
  <a href="https://introlee.com">introlee.com</a> ·
  <a href="https://github.com/Introlee/introlee-docs">Docs</a> ·
  <a href="https://github.com/Introlee/introlee-admin/issues">Issues</a> ·
  <a href="https://github.com/Introlee/introlee-api/blob/staging/CONTRIBUTING.md">Contributing</a> ·
  <a href="https://www.devweekends.com/dwosi">DWOSI</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <a href="https://www.devweekends.com/dwosi"><img src="https://img.shields.io/badge/part%20of-DWOSI-f2a91c" alt="Part of DWOSI"></a>
</p>


The admin panel for Introlee maintainers: user lookup, service health, usage
stats, agent observability and an audit log of admin actions.

Introlee is a platform for people job hunting who have decided the job board is
a dead end: build a profile once, and the platform finds companies that fit,
researches each one properly, and drafts outreach that sounds like a real
person did the homework.

## How it fits

```
introlee-web (Next.js) ──> introlee-api (FastAPI + arq worker) ──> introlee-sourcing (public company data)
                                     └──> introlee-intelligence (opportunity feed) ──> introlee-sourcing
```

- The admin panel talks only to [`introlee-api`](https://github.com/Introlee/introlee-api), through
  its admin routes. It never calls the other services directly.
- How the services fit together:
  [system architecture](https://github.com/Introlee/introlee-docs/blob/main/docs/architecture/overview.md).

## Run it

You need Node 22.18 or newer, pnpm 11.9.0, and a running admin API from
[`introlee-api`](https://github.com/Introlee/introlee-api) with at least one admin
account. That repo's README explains both.

```bash
cp .env.example .env.local   # then fill in INROAD_ADMIN_JWT_SECRET
pnpm install --frozen-lockfile
pnpm dev                     # http://127.0.0.1:3001
```

Use `pnpm build` and `pnpm start` for anything other people can reach. The
development server adds debugging data to its pages.

## Configure it

All values are read on the server. None may start with `NEXT_PUBLIC_`.

| Name | Needed | What it is |
| --- | --- | --- |
| `INROAD_ADMIN_API_URL` | yes | Address of the admin API |
| `INROAD_ADMIN_APP_URL` | yes | Address of this app, the same value as in the API. Must be `https` outside `local` |
| `INROAD_ADMIN_JWT_SECRET` | yes | The API's admin session secret, at least 32 characters. Do not reuse another secret |
| `INROAD_ADMIN_ENV_LABEL` | yes | `local`, `staging` or `production`, shown in the header |
| `SENTRY_DSN` | no | Turns on error reports, sent without request or user data |

Sign in at the address in `INROAD_ADMIN_APP_URL`: a sign-in only finishes in the browser,
and on the host, where it started. `/api/auth/google` keeps a random key in a ten-minute
cookie and sends the API its SHA-256 digest; `/auth/callback` sends the key back with the
one-time login code, then clears the cookie.

## Check it

```bash
pnpm format:check
pnpm typecheck
pnpm test
pnpm lint
pnpm build
python3 scripts/detect-malware.py
```

`pnpm check-tokens` compares `styles/tokens.css` with a checkout of `introlee-web`
next to this one. After an admin API change, run `pnpm generate-api-client` and
commit `lib/api/schema.d.ts`.

[docs/admin-ui.md](docs/admin-ui.md) lists the pages and the shared parts they use.

## Contributing

Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the shared
[contributing guide](https://github.com/Introlee/introlee-api/blob/staging/CONTRIBUTING.md).

## Security

Report vulnerabilities privately, never in a public issue. See [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE).

The Introlee name and logo are not covered by the license: see [TRADEMARKS.md](TRADEMARKS.md). Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before contributing.

---

<p align="center">
  <a href="https://www.devweekends.com/dwosi">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://www.devweekends.com/brand/dw-wordmark-white.png">
      <img alt="Dev Weekends" src="https://www.devweekends.com/brand/dw-wordmark-black.png" height="32">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Introlee is part of <a href="https://www.devweekends.com/dwosi">DWOSI</a>, the Dev Weekends Open Source Initiative.</strong><br>
  DWOSI is an initiative of <a href="https://devweekends.com/">Dev Weekends</a>. Free and open to every contributor.
</p>

<p align="center">
  <a href="https://devweekends.com/">Website</a> ·
  <a href="https://www.devweekends.com/dwosi">DWOSI</a> ·
  <a href="https://www.linkedin.com/company/devweekends/">LinkedIn</a> ·
  <a href="https://www.instagram.com/devweekends">Instagram</a> ·
  <a href="https://www.youtube.com/@devweekends">YouTube</a> ·
  <a href="https://discord.gg/Cy7Rgkf4Up">Discord</a>
</p>

<p align="center">
  Maintained by <strong>Abdul Moiz</strong> ·
  <a href="https://github.com/Abdul-Moiz31">GitHub</a> ·
  <a href="https://www.linkedin.com/in/im-abdulmoiz/">LinkedIn</a> ·
  <a href="https://medium.com/@iam-abdulmoiz">Medium</a> ·
  <a href="https://iamabdul-moiz.vercel.app/">Portfolio</a><br>
  <a href="mailto:abdul.moiz@devweekends.com">abdul.moiz@devweekends.com</a> ·
  <a href="mailto:abdulmoiz3140@gmail.com">abdulmoiz3140@gmail.com</a>
</p>
