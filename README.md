# Krikbuzz Live

**Real-Time Cricket Telemetry, AI Broadcast Commentary & Interactive Fan Engine**

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?logo=next.js&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_%2B_ws-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?logo=google&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

**Live demo:** [Krikbuzz Live](https://krikbuzz-live-a-live-cricket-match-dun.vercel.app)

Krikbuzz Live is an end-to-end, mobile-first cricket match centre engineered for low-latency live broadcasts. It pairs a horizontally scaled WebSocket ingestion pipeline with asynchronous Gemini-powered commentary, hallucination-proof match Q&A, live over-by-over predictions, automated chat moderation, and an offline-resilient Progressive Web App (PWA).

See [ROADMAP.md](./ROADMAP.md) for the incremental delivery milestones.

---

## Core Capabilities

- **Sub-Second Ball Fan-Out:** Horizontally scaled API nodes coordinated via Redis distributed locks and Pub/Sub deliver every ball update to connected clients in milliseconds.
- **Lossless Reconnect Replay:** A per-socket buffer-and-drain state machine guarantees strict sequence ordering (`seq`) with zero dropped or duplicated deliveries after network drops.
- **Non-Blocking AI Broadcast Layer:** Delivery events render immediately on client scoreboards while `gemini-2.5-flash` streams commentary, innings highlights, and moderation verdicts asynchronously—backed by strict timeouts and deterministic fallbacks.
- **Grounded "Ask the Match" (Text & Voice):** Answers live match questions directly from a computed telemetry fact sheet with post-generation numeric verification to block hallucinated statistics.
- **Live Prediction Engine & Leaderboard:** Fans predict run buckets (`0-5`, `6-10`, `11+`) per over with automatic lockouts, idempotent settlement, and live ranking updates.
- **Offline-First PWA & Wicket Alerts:** Service Worker shell caching, `localStorage` match snapshots, and browser push notifications on wickets.
- **Dual-Mode Data Ingestion:** Runs an always-on T20 match engine (`demo`) alongside optional live fixture polling via CricAPI with automatic quota protection and seamless fallback.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`web/`)** | Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion, Recharts, Lucide Icons, Web Speech API, Service Worker PWA |
| **Backend (`api/`)** | Node.js, TypeScript, Express, Native `ws` WebSocket Server, Mongoose, Zod, JWT, bcryptjs |
| **Data & Messaging** | MongoDB 7 (persistence & indexed replay), Redis 7 (`ioredis` for Pub/Sub, distributed locks & sliding-window rate limits), Upstash REST fallback |
| **AI Intelligence** | Google Gemini (`@google/genai`, `gemini-2.5-flash`) with request throttling, response caching, hard timeouts, and deterministic fallbacks |
| **Infrastructure** | Docker Compose orchestrating Nginx (`least_conn` LB), dual API replicas (`api-1`, `api-2`), Next.js web server, MongoDB, and Redis |

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["Client Layer (Browser / Mobile PWA)"]
    UI["Next.js App + Service Worker + localStorage Cache"]
  end

  UI -- "HTTPS /api/*" --> LB["Nginx Reverse Proxy (:8080)<br/>least_conn balancing"]
  UI -- "WSS /ws?matchId&since" --> LB

  LB --> N1["API Node 1 (:4000)<br/>Express + ws Hub + Engine"]
  LB --> N2["API Node 2 (:4000)<br/>Express + ws Hub + Engine"]

  N1 <-->|"Pub/Sub · krikbuzz:events"| RD[("Redis 7")]
  N2 <-->|"Pub/Sub · krikbuzz:events"| RD
  RD --- LOCK{{"Ingestion Lock<br/>kb:ingest:demo"}}
  RD --- RATE{{"Sliding-Window Limiter"}}

  N1 --> DB[("MongoDB 7")]
  N2 --> DB

  N1 -.->|"Async AI Tasks"| AI["Google Gemini<br/>gemini-2.5-flash"]
  N2 -.->|"Async AI Tasks"| AI

  SSR["Next.js Server (:3000)"] --> UI
```

### Multi-Node Coordination
Running two API replicas behind Nginx proves real horizontal fan-out rather than single-instance memory broadcasting:
1. Both `api-1` and `api-2` compete for a Redis mutex (`SET kb:ingest:demo NX PX`) on each simulator tick.
2. Only the lock holder computes the next delivery, persists it to MongoDB with a strictly monotonic `seq`, and publishes the payload to Redis Pub/Sub.
3. Both nodes receive the published event and push it to their respective connected WebSocket clients.
4. If a client disconnects from `api-1` and reconnects to `api-2`, it replays all missed deliveries cleanly from MongoDB using its last known `seq`.

---

## Getting Started

### Option 1: Full Production Stack (Docker Compose)

```bash
cp .env.example .env          # Optional: add GEMINI_API_KEY and CRICAPI_KEY
docker compose up --build
```

| Service | Endpoint |
| :--- | :--- |
| **Web Application** | `http://localhost:3000` |
| **Load-Balanced API** | `http://localhost:8080/api/health` |
| **WebSocket Gateway** | `ws://localhost:8080/ws?matchId=demo&since=0` |
| **MongoDB** | `localhost:27017` (Database: `krikbuzz`) |
| **Redis** | `localhost:6379` |

On boot, the API automatically builds unique indexes and idempotently seeds:
- **Admin account:** `admin@krikbuzz.live` / `Admin@123` (configurable via env vars)
- **Live Match (`demo`):** *India vs Australia — Live T20*
- **Match Simulator:** Generates one delivery every 3 seconds, cycling continuously across Innings 1, Innings 2, and fresh match resets without ever resetting `seq`.

### Option 2: Zero-Dependency Local Development

For rapid local iteration without Docker, the backend supports an in-memory store (`DB_MODE=memory`) with local locks and rate limiters while preserving the exact same domain engine, WebSocket state machine, and API contract.

```bash
# Terminal 1 — Start API in memory mode (http://localhost:4000)
cd api && npm install && DB_MODE=memory SIM_ENABLED=true npm run dev

# Terminal 2 — Start Next.js frontend (http://localhost:3000)
cd web && npm install && npm run dev
```

To run against a local MongoDB/Redis instance outside Docker, set `DB_MODE=mongo`, `MONGODB_URI`, and optionally `REDIS_URL` inside `api/.env`.

---

## Configuration Reference

Configure environment variables in `.env` (see `.env.example` for defaults):

| Group | Variables | Description |
| :--- | :--- | :--- |
| **Runtime & Storage** | `PORT`, `DB_MODE`, `MONGODB_URI`, `REDIS_URL` | Core server config (`memory` or `mongo` mode) |
| **Serverless Redis** | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | REST fallback for rate limiting when TCP Redis is absent |
| **Authentication** | `JWT_SECRET`, `JWT_EXPIRES_IN`, `GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Bearer JWT signing and optional Google OAuth ID token login |
| **Seeded Admin** | `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Initial privileged operator credentials |
| **AI Pipeline** | `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_TIMEOUT_MS`, `GEMINI_RPM`, `GEMINI_CACHE_TTL_MS`, `GEMINI_QUEUE_WAIT_MS` | Gemini runtime, rate throttling (default 10 RPM), caching, and fallback deadlines |
| **Live Feed (Optional)** | `CRICAPI_KEY`, `CRICAPI_POLL_MS`, `CRICAPI_DAILY_LIMIT`, `CRICAPI_BUFFER` | External match polling with daily quota guard |
| **Simulator & Web** | `SIM_ENABLED`, `SIM_INTERVAL_MS`, `MATCH_ID`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL` | T20 simulator cadence and frontend gateway URLs |

### Safe Environment Setup

- Treat values in `.env.example` as local-development defaults only. Copy the file to `.env` and replace any sample credentials before deploying.
- Keep real credentials in `.env` locally or in your deployment platform's secret manager. `.env` is gitignored; do not commit it or paste secret values into documentation or issue reports.
- `NEXT_PUBLIC_*` variables are included in browser-visible code. Use them only for public configuration such as API URLs or a public OAuth client ID—never for tokens, passwords, or private API keys.
- Production must use a unique, high-entropy `JWT_SECRET` and a non-default `ADMIN_PASSWORD`. Rotate credentials immediately if they were ever committed or shared.

### External Live Feed & Quota Protection (CricAPI)
The built-in `demo` match always runs locally so testing and demos never depend on third-party uptime. When `CRICAPI_KEY` is configured, the backend polls live fixtures every `CRICAPI_POLL_MS` (default `300s`) and appends them to `GET /api/matches`.

A quota circuit-breaker halts polling at `CRICAPI_DAILY_LIMIT - CRICAPI_BUFFER` (95/100 calls by default). On missing keys, network errors, or exhausted quotas, the platform gracefully transitions to `Simulator Mode` while retaining the last valid match snapshot. Inspect live quota status via `GET /api/quota`:

```json
{
  "provider": "cricapi",
  "used": 18,
  "limit": 100,
  "remaining": 82,
  "mode": "live_api",
  "fallbackActive": false,
  "matches": 6
}
```

---

## API & WebSocket Specification

All REST endpoints are mounted under `/api`. Protected routes require `Authorization: Bearer <token>`.

### REST Endpoints

| Endpoint | Access | Behavior |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Health check (`200 { "status": "ok" }`) |
| `GET /api/quota` | Public | CricAPI usage counters and active ingestion mode |
| `POST /api/auth/signup` | Public | Registers a `fan` account (`201 { token, user }`); rejects privilege escalation |
| `POST /api/auth/login` | Public | Authenticates credentials (`200 { token, user }` / `401`) |
| `POST /api/auth/google` | Public | Verifies Google ID token and issues session JWT |
| `GET /api/auth/me` | Bearer | Restores active user session |
| `GET /api/matches` | Public | Lists active matches (always includes `demo`) |
| `GET /api/matches/:id/balls?since=<seq>` | Public | Returns ordered deliveries where `seq > since` (`seq ASC`) |
| `GET /api/matches/:id/scorecard` | Public | Full batting/bowling tables, fall of wickets, over breakdown, and innings highlights |
| `POST /api/matches/:id/predictions` | Bearer | Submits `{ innings, over, bucket }` (`201`); rejects locked/duplicate overs (`409`) |
| `GET /api/matches/:id/predictions` | Bearer | Returns authenticated user's prediction history and points |
| `GET /api/matches/:id/leaderboard` | Public | Ranked fan leaderboard sorted by `points DESC` |
| `GET /api/matches/:id/chat` | Public | Fetches the latest 100 approved chat messages |
| `POST /api/matches/:id/chat` | Bearer | Posts `{ text }` (`201`); rate-limited at 5 msgs/10s (`429`); toxicity blocked (`422`) |
| `POST /api/matches/:id/ask` | Public | Grounded Q&A endpoint (`{ question }` -> `200 { answer }`) |
| `POST /api/matches/:id/simulate` | Admin | Operator controls (`401`/`403` enforced): `ball`, `pause`, `resume`, `speed`, `end_innings`, `reset` |

> **Over Indexing Convention:** `over` is 0-indexed by completed overs (e.g., delivery `6.3` maps to `over: 6, ballInOver: 3`). Prediction locks engage immediately once the first ball of that `over` is recorded.

### WebSocket Protocol

Connect via `ws://<host>/ws?matchId=<id>&since=<lastSeq>`.

**Delivery Payload (`ball`):**
```json
{
  "type": "ball",
  "seq": 42,
  "matchId": "demo",
  "innings": 1,
  "over": 6,
  "ballInOver": 3,
  "isLegal": true,
  "runs": 4,
  "extras": 0,
  "extraType": null,
  "isWicket": false,
  "wicketType": null,
  "batsman": "V. Kohli",
  "nonStriker": "R. Sharma",
  "bowler": "M. Starc",
  "commentary": null,
  "scoreboard": { "runs": 54, "wickets": 1, "overs": "6.3", "runRate": 8.31 },
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

**Additional Socket Events:** `commentary_update`, `chat`, `leaderboard_update`, `innings_summary`, `prediction_locked`, `replay_complete`, `sim_state`, and `match_reset`.

---

## Cricket Domain Rules & Mechanics

- **Delivery Accounting:** `WIDE` and `NO_BALL` increment team/bowler runs without advancing `legalBalls`. `BYE` and `LEG_BYE` advance `legalBalls` without crediting batter runs or bowler runs conceded. Overs format as `floor(legalBalls / 6).(legalBalls % 6)`.
- **Innings Lifecycle:** Concludes at 10 wickets, 120 legal balls, or target chase completion. Automatically transitions `Innings 1 -> Innings 2 (target = runs + 1) -> New Match` while preserving a globally increasing `seq`.
- **Prediction Settlement:** Exact bucket awards `+10` pts; adjacent bucket (`0-5 <-> 6-10`, `6-10 <-> 11+`) awards `+3` pts; otherwise `0`. Settled idempotently upon over completion (6 legal balls) or mid-over innings termination.
- **Two-Stage Chat Moderation:** Enforces a Redis sliding-window limiter first, followed by a fast blocked-phrase pre-filter and an asynchronous LLM toxicity classifier. Rejected messages are never persisted or broadcast.

---

## Frontend Architecture & UX

- **Adaptive Workspace Shell:** Collapsible desktop sidebar, mobile drawer + bottom navigation, `Cmd/Ctrl + K` command palette, live fixture ticker, telemetry status pills, and 4 instant CSS-variable themes (*Midnight Stadium*, *Daylight Classic*, *Broadcast Neon*, *Pitch Emerald*).
- **Match Hub & Detail Views:** Dedicated routes (`/`, `/live`, `/upcoming`, `/results`, `/match/[id]`) featuring spring-animated scoreboards, win-probability bars, worm & Manhattan charts, sticky action rails, and full batting/bowling scorecards.
- **Voice & Text Ask AI:** Suggested query chips, grounded conversational answers, and Web Speech API microphone input with optional read-aloud.
- **Admin Control Drawer:** Conditionally rendered for `role: "admin"` users to inject boundaries, wickets, extras, adjust simulator speed (`1s / 3s / 5s`), end innings, or reset the match live.
- **Accessibility & Resilience:** Keyboard-navigable controls, `aria-live` commentary regions, reduced-motion support, skeleton loaders, React error boundaries, and cached offline scorecards (`OFFLINE — Cached Scorecard`).

---

## Engineering Deep-Dive

### 1. Lossless Reconnect State Machine (`api/src/realtime/hub.ts`)
To prevent race conditions where live deliveries arrive during a database catch-up query, every WebSocket connection executes a **Buffer-Replay-Flush** cycle:
1. On connection (`/ws?matchId=demo&since=57`), the socket enters `REPLAYING` state and registers a dedicated `liveBuffer` **before** querying MongoDB.
2. Any live Redis Pub/Sub events arriving during the query are appended to `liveBuffer` rather than written directly to the socket.
3. The hub executes an indexed range scan (`Ball.find({ matchId, seq: { $gt: since } }).sort({ seq: 1 })`, backed by a compound unique index on `{ matchId: 1, seq: 1 }`) and streams historical balls while tracking `lastSentSeq`.
4. `liveBuffer` is sorted and drained, emitting only deliveries where `seq > lastSentSeq` to guarantee zero gaps and zero duplicates.
5. The socket transitions to `LIVE` mode and emits `replay_complete`. Clients also maintain a local `Set` of seen sequence numbers as a secondary guard.

### 2. Zero-Hallucination AI Grounding (`api/src/services/facts.ts` & `ask.ts`)
LLMs are never given raw database access or unconstrained generation privileges:
- **Deterministic Fact Sheet:** `buildFactSheet()` computes exact totals, run rates, partnerships, top performers, last-5-over splits, and recent balls directly from authoritative match state.
- **Exact Intent Fast-Path:** Standard statistical queries (top scorer, best economy, current run rate, target equation, extras, fall of wickets) resolve via deterministic code with zero LLM variance.
- **Strict Grounding & Refusal:** Open-ended queries send only the serialized `MATCH_DATA` JSON to Gemini with strict refusal directives for out-of-scope prompts (weather, player trivia, future predictions).
- **Numeric Verification Guard:** `isGrounded()` extracts all numerical values from Gemini's output and cross-checks them against the Fact Sheet. Any unverified number triggers an automatic fallback to a deterministic summary.
- **Bounded Latency:** Hard per-call timeouts (`5s` commentary, `8s` ask/moderation) ensure a degraded or missing API key never stalls the live feed.

### 3. Scaling Bottlenecks at 100,000+ Concurrent Fans
| Bottleneck at 100K Scale | Architectural Mitigation |
| :--- | :--- |
| **Socket Fan-Out & Event Loop Saturation** | Decouple into stateless WebSocket edge gateways, pre-serialize JSON frames once per delivery, enforce slow-consumer drop policies, and terminate TLS at edge proxies. |
| **Reconnect Thundering Herd** | Serve recent delivery tails (`last N balls`) from Redis Streams or capped sorted sets, reserve MongoDB for deep historical replay, and enforce jittered exponential backoff on clients. |
| **Redis Pub/Sub Broadcast Overhead** | Partition channels per match/region using a two-tier fan-out tree (core ingest -> regional gateways) or migrate to Kafka / Redis Streams consumer groups; isolate chat from ball channels. |
| **LLM Quota & Cost Spikes** | Generate commentary once per delivery and broadcast globally; layer semantic caching over Ask-the-Match; gracefully degrade chat moderation to fast deterministic filters under quota pressure. |
| **Single-Writer Clock Resilience** | Back the Redis ingestion mutex with MongoDB unique index constraints (`{ matchId: 1, seq: 1 }`) and evolve toward a dedicated sequencer service for multi-match orchestration. |

---

## Testing & Performance Verification

### Automated Test Suite
The backend ships with 39 automated tests across 4 Vitest suites covering domain math, REST contracts, RBAC, and real-time concurrency:

```bash
cd api && npx tsc --noEmit     # Static type verification
cd api && npm run build        # Production TypeScript build
cd api && npm test             # 4 suites, 39 tests (unit, contract & WS replay)
cd web && npm run build        # Next.js production build & typecheck
```

| Test Suite | Coverage |
| :--- | :--- |
| `tests/cricket.test.ts` | Legal ball/over math, extras, monotonic `seq`, wicket/innings transitions, 10/3/0 prediction scoring, fact-sheet accuracy, and numeric grounding verification |
| `tests/contract.test.ts` | Full REST contract, RBAC (`401`/`403`/`200`), duplicate/locked prediction `409`s, moderation `422`, rate-limit `429`, and Zod validation |
| `tests/realtime.test.ts` | 50 concurrent WebSocket clients receiving deliveries under `<1000ms`, disconnect/reconnect replay with zero duplicates during active ingestion, and async commentary delivery |

### Live WebSocket Load Benchmark
Test any local or deployed instance with real concurrent sockets using the included benchmark script:

```bash
cd api && npm run loadtest [http://127.0.0.1:4000](http://127.0.0.1:4000) 50
```

- Measures p50, p95, and max delivery latency across all connected clients after replay completion.
- Exits non-zero if any live delivery breaches the `1000ms` latency SLA.
- **Local baseline:** `50/50` concurrent clients, `max 7ms` delivery latency.

> **Deployment Note:** Full Docker Compose, MongoDB/Redis multi-node failover, live Gemini generation, and browser push notification permissions should be verified against your target container host. See **[DEPLOYMENT.md](DEPLOYMENT.md)** for production hosting steps (Railway/Render + Vercel).

---

## Project Layout

```text
.
├── api/
│   ├── src/
│   │   ├── cricket/       # Pure cricket rules engine & T20 delivery simulator
│   │   ├── store/         # Storage abstraction (MongoDB/Mongoose & in-memory)
│   │   ├── realtime/      # Redis Pub/Sub bus, WS replay hub & tick scheduler
│   │   ├── ai/            # Gemini client, throttling, caching & chat moderation
│   │   ├── services/      # Ball ingestion, fact-sheet builder, Ask AI & bootstrap
│   │   └── routes.ts      # Express routes, JWT auth & Zod payload validation
│   ├── scripts/           # Live WebSocket load-test runner
│   ├── tests/             # Vitest unit, contract & concurrency suites
│   └── Dockerfile
├── web/
│   ├── app/               # Next.js App Router pages, layouts & error boundaries
│   ├── components/        # Scoreboard, charts, predictors, chat, Ask AI & Admin drawer
│   ├── lib/               # Typed API client, WS hook, auth state & formatters
│   ├── public/            # PWA manifest, Service Worker & adaptive icons
│   └── Dockerfile
├── docker-compose.yml     # Multi-node API + Nginx + MongoDB + Redis + Web stack
├── nginx.conf             # Load balancer & WebSocket upgrade configuration
├── .env.example
└── DEPLOYMENT.md
```

---

## Interactive Feature Walkthrough

1. **Live Telemetry:** Launch `http://localhost:3000` to observe 3-second deliveries, animated scoreboard transitions, worm/Manhattan charts, and asynchronous AI commentary populating after each ball.
2. **Predictions & Rankings:** Sign up as a fan, lock a run bucket in **Next-Over Predictor**, and watch points (`+10` / `+3` / `0`) and leaderboard positions update automatically when the over completes.
3. **Moderation & Rate Limiting:** In **Fan Chat**, send an abusive phrase to trigger an inline moderation block (`422`), or send 6 rapid messages to trigger the sliding-window rate limiter (`429`).
4. **Admin Injection & Push Alerts:** Enable the wicket notification bell, log in as `admin@krikbuzz.live` / `Admin@123`, open the **Admin Drawer**, and trigger a **Wicket** or **End Innings** to watch real-time broadcast celebrations and AI innings highlights.
5. **Grounded Ask AI:** Ask *"Best economy bowler?"* for live telemetry stats, then ask *"What is the weather?"* to verify grounded refusal. Use the mic button in Chromium browsers for Voice Ask.
6. **Offline PWA & Catch-Up:** Toggle **Offline** in DevTools Network settings to verify the cached scorecard (`OFFLINE — Cached Scorecard`), then return **Online** to watch automatic `since=<lastSeq>` catch-up replay.
