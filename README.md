# Log Ingestion and Querying System


- Backend: Node.js + Express with strict schema validation (AJV), durable JSON-file persistence, robust filtering, and real-time updates via WebSockets.
- Frontend: React (Vite) with a clean developer-focused UI, dynamic filtering, debounced search, visual level cues, and an analytics view.
- Data store: Single JSON file (no external DB), all filtering/sorting done in the Node.js layer.
- Bonus: Real-time log ingestion updates, analytics (logs by level), containerization via Docker Compose.

## Project Structure

```
.
├─ backend/
│  ├─ data/logs.json
│  └─ src/
│     ├─ server.js
│     ├─ storage.js
│     ├─ validation.js
│     └─ filters.js
└─ frontend/
   ├─ index.html
   └─ src/
      ├─ App.jsx
      ├─ main.jsx
      ├─ styles.css
      ├─ components/
      │  ├─ FilterBar.jsx
      │  ├─ LogList.jsx
      │  ├─ LogItem.jsx
      │  └─ Analytics.jsx
      ├─ services/api.js
      └─ hooks/
         ├─ useDebounce.js
         └─ useLogs.js
```

## Backend

- Framework: Express
- Validation: AJV with a strict schema matching the spec
- Persistence: Single JSON file (`backend/data/logs.json`) with a serialized write queue and atomic replace to avoid race conditions or corruption
- API:
  - `POST /logs` — Ingest a single log entry, validates against schema, persists to file, emits real-time event
  - `GET /logs` — Returns logs filtered by any combination of: `level`, `message` (full-text, case-insensitive), `resourceId`, `timestamp_start`, `timestamp_end`, `traceId`, `spanId`, `commit`. Sorted reverse-chronologically
- Real-time: Socket.IO broadcasts `log_created` on successful ingestion

### Run Backend

Requirements: Node.js 18+

```
cd backend
npm install
npm run dev
```

- Default port: `4000` (override with `PORT`)
- Data file: `backend/data/logs.json` (auto-created if missing)

## Frontend

- Framework: React (Vite)
- Features: Dynamic filtering with debounced message search, multi-filter combination, visual log level cues, analytics for counts by level
- Real-time: Subscribes to `log_created` via Socket.IO to update without refresh when new logs arrive

### Run Frontend

```
cd frontend
npm install
npm run dev
```

- Default port: `5173`
- Configure API base URL via `VITE_API_BASE_URL` (defaults to `http://localhost:4000`)

## API Contract

### POST /logs

Body must match the schema exactly:

```
{
  "level": "error|warn|info|debug",
  "message": "string",
  "resourceId": "string",
  "timestamp": "ISO 8601 string",
  "traceId": "string",
  "spanId": "string",
  "commit": "string",
  "metadata": { "...": "object" }
}
```

- Success: 201 Created with the stored log
- Errors: 400 for validation failures; 500 otherwise

### GET /logs

Query parameters (all optional, combinable with AND semantics):

- `level`: string; also supports multiple values via repeated params (`?level=error&level=info`) or comma-separated (`?level=error,info`)
- `message`: string; case-insensitive substring search on `message`
- `resourceId`: string; exact match
- `timestamp_start`: ISO 8601 string; inclusive lower bound
- `timestamp_end`: ISO 8601 string; inclusive upper bound
- `traceId`, `spanId`, `commit`: strings; exact match

Response: 200 OK with reverse-chronological array of logs

## Design Decisions, Trade-offs, and Notes

- File-based DB: Implemented a serialized write queue to avoid concurrent write hazards. Writes are atomic (temp file then replace). Reads are from the in-memory snapshot kept consistent with disk; the GET path filters from this source for performance and simplicity. On startup, the JSON file is loaded or created if missing.
- Validation: AJV provides robust, strict validation and clear 400 responses. This reduces backend errors and ensures data cleanliness.
- Filtering: Pure JavaScript array operations (filter/sort) ensure clarity and are easy to extend. Level filter supports multi-valued queries while remaining backward compatible with a single `level` param.
- Real-time: Socket.IO notifies clients on new log ingestion. The frontend only inserts the new log if it matches the active filters to avoid jarring updates.
- Frontend UX: Debounced text search, clear filters, dynamic updates, visual severity cues, and a lightweight analytics panel to summarize the current result set.

## Docker

Requirements: Docker + Docker Compose

```
docker-compose up --build
```

- Backend: http://localhost:4000
- Frontend: http://localhost:5173
- Log volume is persisted for the backend (`./backend/data`)

## Testing (targeted unit tests, optional)

The core filtering logic is isolated in `backend/src/filters.js`, making it straightforward to add unit tests (e.g., with Jest). For shortness on time, a full test harness is not included, but the module is designed for easy testability with pure functions.

## Seeding (optional)

Curl Request 

```
curl -X POST http://localhost:4000/logs -H "Content-Type: application/json" -d '{
  "level": "error",
  "message": "Failed to connect to database.",
  "resourceId": "server-1234",
  "timestamp": "2023-09-15T08:00:00Z",
  "traceId": "abc-xyz-123",
  "spanId": "span-456",
  "commit": "5e5342f",
  "metadata": { "parentResourceId": "server-5678" }
}'
```

## Assumptions

- The single JSON file is the sole data store; no external DBs are used.
- Filtering semantics are AND across filters. Message search is case-insensitive substring match.
- Level filter supports one or more levels via repeated or comma-separated query params.


