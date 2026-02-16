# Acme Middleware

Middleware that ingests transactions from a Legacy XML API, sanitizes and categorizes them through a configurable rules engine, stores everything in PostgreSQL and exposes a React dashboard + REST API.

**Stack:** React 19 · React Router v7 · Tailwind 4 · Express 5 · Prisma 7 · PostgreSQL 16 · TypeScript · Zod 4

## Running locally

You need Node >= 22 and Docker.

```bash
npm install

# start postgres
docker compose up -d db

# generate prisma client + run migrations
npx prisma generate
npx prisma migrate dev

# start dev server (port 3000)
npm run dev

# in another terminal — ingest the sample XML
npm run ingest
```

Then open <http://localhost:3000>.

### With Docker (full stack)

This builds the app image and runs everything (db + app + migrations + ingestion) in one go:

```bash
docker compose up --build
```

The entrypoint handles: migrations → server start → waits for readiness → runs ingestion automatically.

## Project structure

The backend follows a DDD-ish layered architecture:

```text
server/api/transactions/
├── domain/           # entities, value objects, repository interfaces
├── application/      # use cases + DTOs
├── infrastructure/   # prisma repos, xml parser, sanitizers, rules engine
└── presentation/     # express routes, controllers, zod validators
```

## Database schema

Two tables: `merchants` and `legacy_transactions`.

```text
merchants                    legacy_transactions
┌─────────────────┐         ┌───────────────────────┐
│ id          PK  │───┐     │ id              PK    │
│ name      UQ    │   │     │ txn_id          UQ    │
│ created_at      │   │     │ description           │
│ updated_at      │   └────→│ merchant_id     FK    │
└─────────────────┘         │ amount   DECIMAL(12,2)│
                            │ raw_amount            │
                            │ currency    VARCHAR(3) │
                            │ date                  │
                            │ category              │
                            │ created_at            │
                            │ updated_at            │
                            └───────────────────────┘
```

Why this schema:

- **`DECIMAL(12,2)` for amounts** — avoids floating point rounding issues. Financial data needs exact precision.
- **`raw_amount` column** — keeps the original string from the XML (e.g. `"$5.50"`, `"1,200.00"`) so we have an audit trail of what came in before sanitization.
- **Merchants as a separate table** — the XML descriptions are messy (`"AMZN Mktp US*123"`, `"PAYPAL *EBAY"`), so we extract and normalize merchant names into their own table. This avoids duplicates and makes querying by merchant trivial.
- **Indexes on `category`, `merchant_id`, `date`** — these are the columns we'll filter/sort by most often.

## API

```text
GET  /api/v1/transactions              # list all (supports ?category=X)
GET  /api/v1/transactions/categories   # distinct categories
POST /api/v1/transactions/ingest       # send XML body (Content-Type: application/xml)
GET  /api/v1/legacy/transactions       # legacy API simulator (serves raw XML)
```

Quick test:

```bash
curl http://localhost:3000/api/v1/transactions
curl "http://localhost:3000/api/v1/transactions?category=eCommerce"
```

## Rules engine

Categories are assigned by keyword matching against the transaction description. Rules live in `server/api/transactions/infrastructure/rules-engine/rules-config.ts`:

```typescript
{ category: 'eCommerce', keywords: ['AMZN', 'AMAZON', 'EBAY', 'PAYPAL', 'SHOPIFY'] }
{ category: 'Transport & Food', keywords: ['UBER', 'LYFT', 'STARBUCKS', 'DOORDASH'] }
```

To add a category, just push another object to the array. The engine does case-insensitive matching, first match wins. It's injected via constructor so you can swap it out for tests or different environments.

## Error handling for bad Legacy API data

The ingestion pipeline is designed to not blow up on bad data. Each transaction is processed individually inside a try/catch, so if one fails the rest still go through.

Here's what happens at each layer:

1. **XML parsing** — `XmlParserService` checks that every `<transaction>` has the 5 required fields (`txn_id`, `description`, `amount`, `currency`, `date`). Missing fields → error with the element index.

2. **Value Objects** — `Amount`, `Currency`, `TransactionDate` and `TransactionId` all validate on construction. Unparseable amount, non-ISO currency code, or weird date format → descriptive exception.

3. **Partial success** — `IngestTransactionsUseCase` wraps each transaction individually. Failures increment a `failed` counter and the error message gets appended to an `errors[]` array in the response. If there were partial failures, the endpoint returns HTTP 207 instead of 201.

4. **Logging** — Winston logs every error with timestamp, stack trace and service metadata as structured JSON.

In a production scenario I'd also add:

- A dead letter queue (SQS, RabbitMQ) for failed transactions so they can be retried or reviewed manually
- Alerts if the failure rate crosses a threshold (e.g. >20% of a batch)
- An `ingestion_errors` table to persist the raw XML and error reason for each failed transaction
- A health check against the Legacy API before kicking off a large batch

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run ingest` | Run XML ingestion script |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations |
