# Integration review branch

A place to assemble the front end against the AI and back-end work.

## Pointing the front end at a service

Two variables, both read at build time (no code change, no rebuild hack):

| Variable            | Values                                 | Meaning                          |
| ------------------- | -------------------------------------- | -------------------------------- |
| `VITE_API_MODE`     | `mock` (default) / `http`              | fixtures, or the real service    |
| `VITE_API_BASE_URL` | origin, e.g. `https://api.example.com` | `/api/v1` is appended once, here |

Each of the six student/mentor APIs can also move on its own, which is how they
migrate: `VITE_API_STUDENT`, `VITE_API_PROGRAMS`, `VITE_API_ROADMAP`,
`VITE_API_PORTFOLIO`, `VITE_API_TEAM`, `VITE_API_MENTOR` = `http` or `mock`.
Unset means "follow `VITE_API_MODE`".

```bash
VITE_API_MODE=http VITE_API_BASE_URL=http://localhost:4400 \
  pnpm --filter @techbridge/dashboard build
```

## Checking it without a backend

`scripts/stub-api.mjs` serves the routes the dashboard calls, with the shapes
the contracts declare, taken from the demo fixtures, plus the CORS the deployed
front end needs.

```bash
node scripts/stub-api.mjs --port 4400            # answers the routes
node scripts/stub-api.mjs --port 4400 --cold 14  # sleeps for 14s first
```

Regenerate the fixtures after a contract change:

```bash
npx esbuild scripts/dump-demo-fixtures.ts --bundle --platform=node --format=esm \
  --define:import.meta.env='{}' --outfile=/tmp/dump.mjs && node /tmp/dump.mjs > scripts/stub-fixtures.json
```

Open questions with the back end are tracked in `ERRORS.md`.
