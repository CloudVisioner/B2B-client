# SMEConnect: B2B service marketplace (frontend)

Next.js web app for **SMEConnect**. Companies (buyers) post jobs, service providers send quotes, the buyer accepts one and follows the order to completion. The API is in the separate repo [Service-Marketplace](https://github.com/CloudVisioner/Service-Marketplace).

> **Live demo: coming soon.**


> _Screenshot coming soon (home, marketplace, post-job with AI)._

## What it does

- Marketplace of service providers, provider profiles, search and categories.
- **Buyers**: post a job (with the AI assistant), compare and accept quotes, follow orders.
- **Providers**: browse open jobs, send quotes, move orders (start, deliver).
- **Admin** area: users, organizations, jobs, quotes, orders, articles, support content.
- Private chat between the buyer and the provider of a quote, and a Chatbase AI widget.
- **AI assistant** on the post-job page: "Describe what you need" fills the form, shows the missing details as questions, and suggests 3 matching providers. The buyer always checks and clicks Post.

## Tech stack

Next.js 15 (Pages Router), React 18, TypeScript, Apollo Client (GraphQL), Tailwind CSS + Material UI, Tiptap editor, Framer Motion.

## Architecture

```
pages/        one file per route (buyer, provider/, admin/, post-job, orders, ...)
libs/         components/<feature>/, auth helper, small utils, i18n (English and Korean)
apollo/       GraphQL client, queries and mutations, reactive state
config/urls.ts  ONE place for every backend URL (from NEXT_PUBLIC_* variables)
```

The browser talks to the API over GraphQL (HTTP) and a JSON websocket. The login token is sent in a header, and for the chat as the first websocket message, never in a URL. The backend decides who may see what; the frontend only asks.

## The AI feature and its real score

The assistant runs in the backend; the box is in `pages/post-job.tsx` and `libs/components/post-job/AiAssistBox.tsx`. It fills only empty fields (or fields it filled before), highlights them, and never overwrites what the buyer typed.

On the real evaluation (30 made-up requests, 25 normal and 5 attacks, real model `gemini-2.5-flash`) it got **201 / 205 checks right (98.0%)**, 28 of 30 whole requests, and **5 of 5 attacks** blocked. Details and the two failures: see the [backend README](https://github.com/CloudVisioner/Service-Marketplace#ai-request-assistant).

## Run it locally

Needs Node 20+ and the backend running (see its README).

```bash
npm ci
cp .env.example .env.local      # set NEXT_PUBLIC_API_GRAPHQL_URL=http://localhost:4001/graphql
                                # and NEXT_PUBLIC_PUBLIC_CHAT_WS_URL=ws://localhost:4001
npm run dev                     # http://localhost:3001
```

Log in with the fake seed users from the backend (`buyer1` / `Dev12345`). `npm run build` makes a production build; it stops with an error if `NEXT_PUBLIC_API_GRAPHQL_URL` is missing.

## License

MIT, see [License](License).
