# Mini Morning Brief

Pick the stocks you follow and see what changed in them on the last trading day. The brief reports facts and rule-based flags only. It never gives advice, targets or predictions.

**Live app:** https://mini-morning-brief-nu.vercel.app

**Live API:** https://mini-morning-brief-api-indol.vercel.app/brief

## Run it

With Docker:

```
docker compose up --build
```

Open http://localhost:3000. This starts PostgreSQL, runs the migrations, imports `data/prices.csv`, then starts the API (port 3001) and the web app. The watchlist starts empty, so add stocks on the Watchlist page first.

Without Docker you need Node.js 24, Python 3.12 and an empty PostgreSQL database.

1. Copy `api/.env.example` to `api/.env` and `web/.env.example` to `web/.env.local`. Set `DATABASE_URL` to your database.
2. In `api/`: `npm ci`, `npm run migrate`, `npm run build`, `npm start`.
3. In `importer/`: `pip install -r requirements.txt`, set `DATABASE_URL` in the shell, then `python -m price_import ../data/prices.csv`.
4. In `web/`: `npm ci`, `npm run dev`.

## Tests

| Folder | Command | Covers |
| --- | --- | --- |
| `api/` | `npm test` | Facts, every flag rule at its limit, "Not enough history", card order, sentences, date validation |
| `importer/` | `pip install -r requirements-dev.txt`, `pytest` | Row validation and duplicate handling |

GitHub Actions runs both, plus lint, builds and a full `docker compose up` check.

## Where things are

| Path | Purpose |
| --- | --- |
| `importer/price_import/rows.py` | Validates CSV rows and removes duplicates |
| `importer/price_import/store.py` | Writes rows to PostgreSQL |
| `api/migrations/` | Database schema |
| `api/src/brief/brief-engine.ts` | Facts, flags and card order. Pure functions, no database |
| `api/src/brief/brief-sentence.ts` | Sentence templates |
| `api/src/brief/brief.repository.ts` | SQL for the brief |
| `api/src/watchlist/`, `api/src/instruments/` | The other endpoints |
| `web/app/` | Brief page, Watchlist page and the server action that saves changes |
| `web/components/market-map.tsx` | "The day at a glance" chart. `x()` and `y()` turn facts into positions |
| `web/components/brief-board.tsx` | Flag filters and the list of stock cards |

## API

| Request | Success | Errors |
| --- | --- | --- |
| `GET /instruments` | 200 | |
| `GET /watchlist` | 200 | |
| `POST /watchlist` with `{"symbol": "ALPHAENG"}` | 201 | 400 invalid symbol, 404 unknown symbol, 409 already added |
| `DELETE /watchlist/:symbol` | 204 | 400 invalid symbol, 404 not on the watchlist |
| `GET /brief?date=YYYY-MM-DD` | 200 | 400 invalid date, 404 no data for that date |

Without `date`, the brief uses the latest date in the data. Errors look like `{"statusCode": 404, "error": "Not Found", "message": "Unknown symbol: NOPE"}`.

## How bad rows are handled

The import skips a bad row and logs its line number and reason. It never repairs a value, because a guessed price would show up in the brief as a fact. The sample file has 445 rows: 441 are imported and 4 are skipped.

| Line | Stock | Problem |
| --- | --- | --- |
| 145 | BHARATCHEM, 11 Dec | Volume is empty |
| 153 | ALPHAENG, 4 Nov | Exact copy of an earlier row |
| 322 | CORALBANK | Date is 2026-13-01 |
| 395 | EVERGREENFMCG, 4 Dec | Close is -5, and the high is below the low |

Validation runs before the duplicate check. This matters for BHARATCHEM: the bad row on line 145 comes before a valid row for the same day on line 176, and the valid row must be kept.

If two valid rows disagree about the same stock and day, the first one is kept and the conflict is logged. The sample file has no such case.

## Design decisions

- **Repeatable import.** The primary key of `daily_prices` is stock plus date, and the import updates on conflict. A second run adds nothing, and a corrected file fixes old values. Everything runs in one transaction, so a failure leaves no partial data.
- **Exact limits.** The engine works with prices in paise and compares whole numbers, so a move of exactly 5% is always a Large move. Flags use the real value, not the rounded one: 4.996% is displayed as 5.00% but is only a Notable move.
- **A stock that did not trade on the brief date** shows "Did not trade on this date" without facts or flags. The rules don't cover this case. Showing the previous day's numbers under a newer date would be misleading. GANGAPHARMA on 4 Dec is an example.
- **Order.** "Largest first" uses the size of the move, so -6% comes before +3%. Cards without facts come last, and ties are sorted by symbol.
- **Brief calculated on request.** The query reads at most 21 rows per stock, so there is no stored result that could become outdated.
- **The browser never calls the API directly.** The Next.js server does, so the API needs no CORS setup and the browser never needs its address.
- **Charts without a library.** The charts are small SVG and CSS components. They only draw facts from the API: `GET /brief` returns the closes of the previous 20 days and the brief date for each stock.
- **Guide lines repeat the limits.** The 2%, 5% and 2× lines in the chart are constants in `market-map.tsx`. The rules themselves live in `brief-engine.ts`, so a change to a limit must be made in both files.
- **Light theme by default.** The theme button saves the choice in a cookie. The server reads it, so the page never flashes in the wrong theme.
- **Plain SQL with `pg`.** With three tables and a handful of queries, an ORM would add more than it saves.

Optional extras included: the date picker and the GitHub Actions workflow.

## Limits and next steps

- There is one shared watchlist and no login, as the assignment allows. Anyone who has the link can change it.
- The controllers and SQL have no automated tests of their own. I would add API tests against a real PostgreSQL database next.
- The import reads the whole file into memory. That suits this size, but years of data for thousands of stocks should be loaded in batches.
- There is no trading calendar, so the date picker lets you choose a weekend and then explains that there is no data.

## Deployment

The web app and the API are two Vercel projects, `web/` and `api/`. PostgreSQL runs on Neon. All three are in Singapore, close to users in India. The API project needs `DATABASE_URL`, and the web project needs `API_URL`.

To deploy a change, run `vercel deploy --prod` in `api/` or `web/`. When both change, deploy the API first, because the web app reads the new fields. After a schema or data change, run the migrations and the import with `DATABASE_URL` set to the direct (unpooled) Neon address.

## Time spent

_Add your hours here._
