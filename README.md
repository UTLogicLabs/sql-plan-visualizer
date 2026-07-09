# SQL Query Plan Visualizer

Paste raw `EXPLAIN ANALYZE` output (Postgres or SQLite) and get an interactive tree diagram of the
query plan, with cost/row-estimate-vs-actual highlighted so you can spot bad estimates and missing
indexes at a glance. Includes a heuristic "smell detector" that flags likely missing indexes and
other planner red flags.

## Stack

React Router v7 (framework mode) + TypeScript + Tailwind v4, deployed to Cloudflare Workers with a
D1-backed permalink store.

## Development

```sh
npm install
npm run dev
```

## Testing

```sh
npm test          # Vitest unit tests
npm run test:e2e  # Playwright e2e tests
```
