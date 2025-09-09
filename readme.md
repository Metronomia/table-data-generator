# Random Table API (Node.js + TypeScript)

This project provides a simple backend server that generates a table with 20 columns and ~1,000,000 rows of random but consistent data. The data is persisted locally in SQLite.

## Prerequisites

- **Python** (needed for some development tooling)
- **Node.js 20**
- **Yarn** (comes with Node.js corepack, enable with `corepack enable`)

## Getting Started

### Development mode

Start the server in development mode (with hot reload):

```bash
yarn install
yarn dev
```

The server will run on **http://localhost:3000**.

### Docker

You can also run the server in Docker:

```bash
docker build -t rand-table-api .
docker run -p 3000:3000 rand-table-api
```

If using docker-compose:

```bash
docker compose up --build -d
```

The SQLite database will be persisted in `./data/randtable.db`.

## API Endpoints

### 1. Health check

```http
GET /api/health
```

Returns the system health and DB connection status.

### 2. Table info

```http
GET /api/tableinfo
```

Returns the list of columns and the total row count.

### 3. Data

```http
POST /api/data
Content-Type: application/json
```

**Body parameters:**

```json
{
  "limit": 100000,
  "skip": 90,
  "sort": [
    { "column": "col3", "sequence": "Descending" },
    { "column": "col4", "sequence": "Descending" }
  ]
}
```

- `limit`: number of rows to return (max 10000 enforced by server)
- `skip`: number of rows to skip (for pagination)
- `sort`: array of sort specifications

**Example request with curl:**

```bash
curl -X POST http://localhost:3000/api/data \\
  -H "Content-Type: application/json" \\
  -d '{"limit":100,"skip":90,"sort":[{"column":"col3","sequence":"Descending"},{"column":"col4","sequence":"Descending"}]}'
```

---

## Notes

- On first boot, the server generates ~1,000,000 rows. This may take several minutes.
- The database is stored locally (`data/randtable.db`) and reused across restarts.
- Delete the DB file to regenerate fresh data.

