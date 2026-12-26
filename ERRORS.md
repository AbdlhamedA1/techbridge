# ERRORS.md — front-end integration notes

The back end keeps the master log; these are the front-end entries to merge into
it. Each one is a place where the front end had to assume something the backend
does not publish yet, so it can be settled in one pass rather than discovered
screen by screen.

## Missing routes (front end calls them, backend has not published them)

| #    | Route                                            | Used by                        | Shape assumed                                                                  |
| ---- | ------------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------ |
| FE-1 | `POST`/`DELETE /users/me/student-profile/github` | Settings: link/unlink GitHub   | `{ username }` in, `StudentProfile` out                                        |
| FE-2 | `GET /programs/:programId/roadmap`               | Student roadmap                | `Roadmap`                                                                      |
| FE-3 | `GET /teams/:teamId/workspace`                   | Team workspace (all five tabs) | `TeamWorkspace`, one aggregate call on purpose so the screen costs one request |
| FE-4 | `POST /teams/:teamId/standups`                   | Standup tab                    | `StandupEntry`; the sprint comes from the active sprint, not the body          |
| FE-5 | `POST /teams/:teamId/ai-reviews`                 | Pull-request tab               | `AiReview` from `{ prNumber }`                                                 |
| FE-6 | `POST /teams/:teamId/chat/messages`              | Chat tab                       | `ChatMessage` from `{ body, kind? }`                                           |
| FE-7 | `GET /dashboards/mentor/tasks?teamId=`           | Mentor tasks                   | `MentorTasksView`                                                              |

`agileRoutes`, `evaluationRoutes`, `programRoutes`, `profileRoutes`,
`portfolioRoutes` and `dashboardRoutes` already cover the rest; every other call
these six screens make is a published route.

## Assumptions to confirm

- **FE-8, profile update.** `PATCH /users/me/student-profile` with
  `{ firstName, lastName, phone }` returns the updated `StudentProfile`.
- **FE-9, programs list query.** `GET /programs?q=&track=&level=`: the UI sends
  `ProgramFilters` as those three keys. A collection may come back bare or
  wrapped in `{ items }`; the adapter reads both, so either is fine, but the
  backend should pick one.
- **FE-10, auth for the deployed front end.** The dashboard is served from
  `https://abdlhameda1.github.io/techbridge/dashboard/` and calls the API on
  another origin, so the API must answer with
  `Access-Control-Allow-Origin: <app origin>`, `Access-Control-Allow-Credentials: true`
  and allow `Accept-Language` in the preflight. Session cookies need
  `SameSite=None; Secure` to survive that hop. Without these the app shows its
  "server is not answering" state even when the API is healthy.
- **FE-11, cold start.** A sleeping free-tier service looks like a dropped
  connection or a 502/503/504 from the gateway. Both are treated as asleep: the
  app retries on its own (6s, 5 attempts) and says so, instead of showing a login
  form or a bare "Failed to fetch". Any other 5xx is a real error.

## Fixed on the front end (no backend change needed)

- The six student/mentor APIs now have HTTP adapters behind the same ports as
  the demo module, so a screen moves from fixtures to the API with an env
  variable rather than a code change.
