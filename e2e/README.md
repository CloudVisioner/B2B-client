# Flow test (English and Korean)

`npm run test:e2e` clicks through: sign up, company profiles, post (form, draft, AI fill), edit, publish, cancel,
filters, quote send and edit, accept, chat, order start/deliver/complete, notifications, marketplace filters,
support, admin filters and a demo edit. It fails on any API error and on any Korean text in a request.

It needs a running web app and API with a **throwaway** database (name ends in `_test`), and Google Chrome.
The exact setup is the `flows` job in `.github/workflows/ci.yml`. Defaults: web `http://localhost:3201`,
API `http://localhost:4301/graphql` (API env: `FRONTEND_URL=http://localhost:3201`, `DEMO_MODE=true`),
Mongo container `b2b-mongo`. Start the API fresh for each run: it allows 10 sign-ups per hour and one run makes 6.
`REAL_AI=1` uses the real AI instead of a fixed answer (the API then needs `GEMINI_API_KEY`).
