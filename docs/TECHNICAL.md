# WAIS: Technical Notes

The developer reference: API, data flow, deployment, tests and design decisions. For the project overview, see the
[README](../README.md).

A financial and digital literacy game set in Brightville. React 18 + Vite + Tailwind on the front, a Node.js +
Express 5 API on PostgreSQL behind it, built as a **hexagonal (ports and adapters)** system. The same game
rules run on the server and, for offline/dev play, in the browser.

## Architecture

```mermaid
flowchart LR
  subgraph client["client/ (React + Vite)"]
    UI["Screens and components<br/>(presentational)"]
    App["App.jsx<br/>(screen flow, UI-only state)"]
    Store["game store<br/>createGameStore(gateway)"]
    Port{{"ProgressGateway port"}}
    Http["HttpProgressGateway<br/>(fetch, sendBeacon)"]
    Local["LocalProgressGateway<br/>(core use cases on localStorage)"]
    MainC["main.jsx<br/>composition root"]
    UI --> App --> Store --> Port
    Http -.implements.-> Port
    Local -.implements.-> Port
    MainC --> Http & Local & Store
  end

  subgraph core["packages/core (pure JavaScript)"]
    UC["application/use-cases<br/>CreatePlayer, StartSession, SubmitResult x6, ..."]
    Ports{{"ports/out<br/>ProgressRepository, PlayerRepository,<br/>Clock, IdGenerator"}}
    Domain["domain<br/>rules, scoring, GameProgress, invariants, errors"]
    UC --> Domain
    UC --> Ports
  end

  subgraph server["server/ (Node 20.19+)"]
    Express["inbound/http<br/>Express 5, zod, helmet, CORS"]
    PG["outbound/postgres<br/>pg, SQL migrations"]
    Sys["outbound/system<br/>clock, uuid"]
    Config["config/<br/>composition root"]
    Config --> Express & PG & Sys
  end

  Http -- "HTTP /api" --> Express
  Express --> UC
  Local --> UC
  PG -.implements.-> Ports
  Sys -.implements.-> Ports
  PG --> DB[("PostgreSQL 16")]
```

### The dependency rule

Dependencies point **inward only**: `packages/core` ← adapters ← composition roots.

- `packages/core` imports nothing but itself: no Node built-ins, no Express, `pg`, React or browser APIs.
  `domain/` does not know `application/`; production code does not import `testing/`.
- Adapters (`server/src/adapters/*`, `client/src/adapters/*`) depend on the core, never on each other
  (inbound ↔ outbound) and never on a composition root.
- Only the composition roots wire adapters: `server/src/config/container.js` and `client/src/main.jsx`.
  Screens, components, `App.jsx` and the store never import an adapter.

`npm run lint:arch` enforces this with dependency-cruiser (`.dependency-cruiser.cjs`), including a check that
an npm package or Node built-in imported into the core is caught. It runs clean.

### Where things live

```
package.json              npm workspaces; dev, build, test, lint:arch, db:migrate, db:lite
docker-compose.yml        postgres:16, volume, healthcheck (+ a wais_test database)
packages/core/
  domain/                 rules/ (grocery, home, cafe, mall, bank, townhall), places, badges, player,
                          progress (GameProgress aggregate + DTO + invariants), results (applyResult),
                          legacySave (migrate + validation), finalStats, errors
  application/
    ports/out/            ProgressRepository, PlayerRepository, Clock, IdGenerator (JSDoc)
    use-cases/            one file per use case
  testing/                in-memory repositories, FixedClock, SequentialIdGenerator, port contract suites
server/src/
  adapters/inbound/http/  app, routes, zod schemas, error mapper, identity (the auth seam)
  adapters/outbound/postgres/  pool, repositories, migrate, migrations/*.sql
  adapters/outbound/system/    SystemClock, UuidGenerator
  config/                 env + composition root
  main.js
client/src/
  ports/ProgressGateway.js
  adapters/               HttpProgressGateway, LocalProgressGateway, localStorage repositories
  store/                  createGameStore (factory taking the gateway), useGameStore
  game/outcomes.js        core input mapping + Result screen copy
  data/chapterN.js        UI copy, dialogue, how-to text, explain*; rule data comes from @wais/core
  dev/                    dev-only /break-ui worst-case toggle (not in production builds)
```

## Setup

Requires Node 20.19+ (or 22.12+) and Docker (for PostgreSQL).

```powershell
npm install
```

Then create a file named `.env` in the project root (it's git-ignored) with these local-development settings.
They match `docker-compose.yml` and are not secrets:

```
PORT=3001
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
DATABASE_URL=postgres://wais:wais_local_dev@localhost:5432/wais
MIGRATE_ON_START=true
VITE_GATEWAY=http
VITE_API_URL=http://localhost:3001
```

```powershell
docker compose up -d
```

```powershell
npm run dev
```

`npm run dev` starts the API on <http://localhost:3001> (it runs the SQL migrations on start) and the game on
<http://localhost:5173>. The player id is kept in `localStorage`; refresh and progress is still there.

**Play without any server** (rules run in the browser, data in `localStorage`):

```powershell
npm run dev:local
```

**No Docker?** For trying the game only: `npm run db:lite` serves PGlite (Postgres compiled to WASM) on port
5432 with data in `.pglite/`. Point the API at it with `DATABASE_URL=postgres://postgres@127.0.0.1:5432/postgres`
and `DATABASE_POOL_MAX=1` in `.env` (PGlite has a single backend).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | API + client together |
| `npm run dev:local` | client only, localStorage gateway |
| `npm run build` | production build of the client |
| `npm test` | all tests (core, server, client) |
| `npm run lint:arch` | dependency rule check |
| `npm run db:migrate` | apply migrations (`npm run db:migrate -w @wais/server -- down` rolls back one) |
| `npm run db:lite` | dev-only PGlite server |

### Tests

`npm test` runs 253 tests in Vitest projects: characterization tests of the original rules (written before
any code moved), domain tests, use-case tests on the in-memory adapters, the shared port contract suites
against the in-memory, Postgres and localStorage repositories, Postgres integration tests (schema checks, a
concurrent race), supertest HTTP tests, and the client gateway and store tests (offline queue, refresh, refused
results, a lost player, legacy import).

Integration tests use `TEST_DATABASE_URL` when it is set (for example the compose `wais_test` database; its
tables are TRUNCATEd), otherwise an in-process PGlite behind its wire-protocol socket, so the real `pg` driver,
migrations and SQL run without Docker.

## Loading: code splitting by chapter

The main bundle holds the title, How to Play, Character, the town map and the Result screen (about 102 kB as
downloaded). Each chapter's screens are a separate file of 4 to 12 kB (`client/src/screens/chapters/*.js`, wired in
`screens/lazyScreens.js`), fetched the first time they are needed. To keep that instant, the game prefetches while
the browser is idle: the opening story from the title screens, and every unlocked place (plus the Finale) from the
map. A loading card appears only if a chapter takes over 300 ms. If a file cannot load (offline, or a new deploy
replaced it while a tab was open), a "This part didn't load" card offers a reload; progress is safe in the browser.

## Deploying to Vercel (game + API + Postgres)

One Vercel project serves everything on one domain: the built game from `client/dist`, and the API as a Vercel
Function at `/api` (`api/index.js` → `server/src/serverless.js`). Same origin means no CORS setup and no
mixed-content problems. `vercel.json` holds the build settings, and each deploy runs the SQL migrations once
(`npm run vercel-build` = `db:migrate` then `build`).

1. **Add a database.** In the Vercel project, open **Storage** → create or connect **Neon** (Postgres) and connect
   it to the project for Production and Preview. That sets `DATABASE_URL` (pooled, used by the API) and
   `DATABASE_URL_UNPOOLED` (direct, used by migrations).
2. **Project settings.** **Root Directory**: the repository root (leave it empty, not `client`). **Framework
   Preset**: Other (`vercel.json` overrides the build and output settings anyway).
3. **Environment variables.** Do **not** set `VITE_API_URL` (unset means "same origin, `/api`"), and leave
   `VITE_GATEWAY` unset or set to `http`. Optional: `DATABASE_POOL_MAX` (default 3 per function instance).
4. **Deploy** (push the branch, or redeploy). Check `https://<your-app>.vercel.app/api/health`: it should answer
   `{"status":"ok","database":"ok"}`.

If the database is not connected yet, the build stops at the migration step with a clear message, and
`/api/health` answers 503. As a safety net, a deployed page that still points at an API on `localhost` (which a
visitor's browser can never reach) plays in browser-only mode instead of showing a permanent offline notice.

## HTTP API

Base URL `http://localhost:3001/api`. JSON in and out. Errors are `{ "error": { "code", "message", "details"? } }`.

| Method and path | Body | Answer |
| --- | --- | --- |
| `POST /players` | `{ name, avatar }` (1 to 14 characters; `boy` or `girl`) | `201 { player: { id, name, avatar }, progress }` |
| `POST /players/import` | `{ save }`: an old `wais-save-v1` object | `201 { player, progress }` |
| `POST /players/:id/session` | none | `{ progress, welcomeBack }`. welcomeBack is decided before lastPlayed is stamped (24 h rule) |
| `POST /players/:id/seen` | none (sendBeacon on `pagehide`) | `204` |
| `GET /players/:id/progress` | none | `{ progress }` |
| `POST /players/:id/results/:place` | per place, below | `{ facts, progress }` |
| `POST /players/:id/broke-seen` | none | `{ progress }` |
| `GET /players/:id/final-stats` | none | `{ finalStats: { saved, scams, accuracy, badges } }` |
| `GET /health` | none | `200 { status: "ok", database: "ok" }` or `503` |

`progress` is shaped exactly like the client's original `game` object (`player`, `xp`, `wallet`, `stars`,
`caught`, `wants`, `badges`, `unlocked`, `completed`, `tripBudget`, `weekBudget`, `envelopes`, `villain`,
`brokeSeen`, `lastPlayed`) plus `brokeEvent`, computed on the server.

**Result bodies.** Clients send the raw run only, never stars, XP, badges, wallet or spent. Every schema is
strict, so any extra key (including a password or OTP field) is a 422.

| Place | Body | The server recomputes |
| --- | --- | --- |
| `grocery` | `{ caught: { rice, eggs, soap, busfare }, wants: [ids] }` | spent from prices; rejects a trip over the trip budget, more of an item than the list needs, or more catches than a 45 s round can drop (53) |
| `home` | `{ start: { food, transport, savings, fun }, choices: [7 × envelope id or null] }` | requires the envelopes to hold exactly the allowance, then replays the week with the Week screen's affordability and "Skip it" rules to get the end balances |
| `cafe` | `{ flags: [ids], links: [{ i, saysSafe }] × 6 }` | which answers were correct, from which links are really safe |
| `mall` | `{ shop: "A" \| "B" }` | A (the scam) saves nothing |
| `bank` | `{ goalFirstTry, securityFirstTry }` booleans | stars from the two flags |
| `townhall` | `{ mistakes }` integer 0 to 99 | stars from the count |

`facts` carries what this run scored (`stars`, `xpGain`, `badge`, and `badge2` at Town Hall) and what the
client's explanation needs: grocery `{ allNeeds, spent }`, home `{ savingsUsed, dry, savedNothing, end }`,
cafe `{ flags, links: [{ i, correct }] }`.

**Status codes.** `404` unknown player or route, `409` locked place, invariant violation or a lost
concurrency race, `422` invalid input (including a malformed player id), `400` malformed JSON, `413` body over 32 KB.

## Trust: Chapters 5 and 6 are client-reported

Chapters 1 to 4 are verified on the server from the raw run. **Chapter 5 (Bank) and Chapter 6 (Town Hall) cannot
be verified**: the server only learns two booleans (goal and password right on the first try) and a mistake count.
A modified client can claim 3 stars there. The password and OTP practice never leave the browser: the strength
check runs client-side, and nothing typed is sent, logged or stored.

## Limitations

- **No accounts, but each player has a secret token.** Creating or importing a player returns a random token
  (32 bytes). The server keeps only its SHA-256 hash (`players.token_hash`); the browser keeps the token next to
  the player id in `localStorage` and sends it as `Authorization: Bearer …` (the `/seen` beacon, which cannot set
  headers, sends `{"token": …}` as its body). Every player route goes through
  `server/src/adapters/inbound/http/identity.js`, which runs the `authenticatePlayer` use case: the id alone answers
  **401**. Players saved before tokens existed get one on their next session (first come, first served).
  Losing the token (cleared browser data) means that game cannot be reached again; the store then re-imports its
  local copy as a new player.
- **Shared computers.** The title screen offers "Not {name}? Remove this saved game", and Start over an existing
  save asks first. Both forget the player on this device at once (cached game, token, unsent results; in local
  mode the records too), so the next person cannot open it with Continue.
- `POST /players/import` accepts any save that passes validation, so it can create a player with any
  *consistent* progress. That is fine for anonymous players; revisit once there are accounts.
- New game and Play again create a new player. Old players stay in the database (no delete endpoint yet), but
  without their token nobody can reach them.

## Decisions I made

**Known quirks, kept on purpose** (pinned by the characterization tests):

- (a) ~~Replaying the grocery after Chapter 2 overwrites the wallet with `tripBudget - spent`.~~ **Fixed on purpose
  (2026-12-05)** when replays from the map were enabled: once the week is planned, a grocery replay records the trip,
  stars and XP but leaves the wallet to the envelopes.
- (b) Budget Master, completion and the Cafe unlock are given even at 1 star.
- (c) Final stats `saved` (1500) and `scams` (4) are hardcoded.
- (d) XP is improvement-based for grocery, home and cafe, but a flat 60 the first time only for mall, bank and town hall.

**Ambiguities, resolved with the smallest reasonable option:**

1. Your local `test-page` was behind `origin/test-page`, so the branch starts from `origin/test-page` (PR #2).
   The uncommitted `vite ^8.4.1` bump on `backend` is in `git stash`, untouched.
2. A place must be unlocked to accept a result. The old App never checked this (the map just hid locked
   places), so three characterization-test inputs changed (unlock the place first, real playable weeks,
   `saysSafe` on links). Their expected stars, XP, badges and text did not change.
3. `facts` also carries `stars`, `xpGain` and `badge` for every place, because the Result screen shows the
   run's stars and XP gain, not the best.
4. The client scores a run instantly with the same core rules (the Result screen appears as fast as before),
   then sends the raw run. The server's progress replaces the local copy once nothing is waiting to be sent.
5. Failed requests never lose progress. The outbox is cached in `localStorage`, retried with backoff, on the
   `online` event and on the next visit. A refused (4xx) result is dropped and the server state reloaded. If the
   server no longer knows the player (404), the local game is imported as a new player.
6. Payslip has no hard maximum: every click on a wrong answer counts, even the same one twice. The bound is
   99. The client clamps to it before sending, and any count of 3 or more scores 1 star anyway.
7. Grocery: a need can be caught at most `need` times (the game never drops more). The total catch cap is
   `ceil(45 / 0.85) = 53`.
8. `place_progress.stars` is nullable, so a 0-star result stays distinct from "never played" (the old
   `stars` object kept a key with 0).
9. `place_progress` and `player_badges` reference `progress`, which references `players`, all `ON DELETE CASCADE`.
   Badges are listed in the order earned; badges earned in the same save keep chapter order.
10. The 14-character name limit counts UTF-16 units everywhere the app checks it (input `maxLength`, zod,
    core). The DB `char_length` counts code points, which is never more, so it never rejects what the app
    accepts. Names are trimmed and inner spaces collapsed, as the Character screen already did, and control
    characters are rejected.
11. `MarkSeen` was added as a use case behind `POST /seen`.
12. Response envelopes: `{ progress }`, `{ finalStats }`, and `{ save }` for import. A malformed id is 422,
    an unknown place 404.
13. Shop A changes nothing, so the client sends nothing for it.
14. The legacy `wais-save-v1` is never deleted. Continue or Start fresh is remembered in `wais-legacy-handled-v1`.
15. As before, New game does not overwrite the saved game until the new character is confirmed.
16. `/pick-ui-library` is not installed, so it could not run. Applying its rule by hand, no client dependency
    was added: state uses React's `useSyncExternalStore`, and the save indicator is in-house (no toast library).
17. `Week.jsx` now builds its choices from the core's `weekOptions`, the same function the server replays with.
18. The Finale's stats screen still computes from the game object with the core's `finalStats` (identical to
    `GET /final-stats`), so the screen is unchanged.
19. The API runs migrations on start (`MIGRATE_ON_START=true`). Turn it off if you migrate separately.

## Replaying mini-games

Tap a finished place on the town map to get **"Play … again?"**; **Play again** starts its mini-game. Best stars
are kept (a worse replay never lowers them). XP follows the original rules: Grocery, Home and the Internet Cafe pay
only for improving the best, while Mall, Bank and Town Hall pay their XP the first time only. A replay doesn't re-show
"Unlocked" on the Result screen or replay the map's unlock animation.

## Music, sound effects and settings

The title screen and the map have a round music button that opens **Settings**, with two rows: **Background
music** and **Sound effects**, each with an on/off switch and a volume slider. Choices are saved on the device
(`localStorage` key `wais-settings-v1`).

Almost everything is synthesized with the Web Audio API (`client/src/audio/`). Two sounds are short CC0 recordings in
`client/public/audio/` (credits in `CREDITS.md` there): the dog's bark and the Certificate's applause. They load in
the background once audio is unlocked, and each falls back to a synthesized version if it cannot load. Browsers allow sound only after the player interacts, so audio unlocks on the first click or key press
(that press is heard too); the music pauses while the tab is hidden.

- **Music:** an original 16-bar loop (`song.js`).
- **Press sounds:** a soft "pop" with a slight random pitch on pointer-down for every enabled button, switch and
  link, from one delegated listener in `client/src/main.jsx` (and Enter/Space on a focused button). Game keys stay
  silent. Buttons marked `data-own-sound` skip it because their result plays its own sound.
- **Mini-game sounds** (`audio.play(name)`, reached by screens through `useSound()` in `SoundContext.jsx`):
  `good` (a Need caught, a red flag found, a right answer, every peso budgeted), `bad` (a Want, a decoy, a wrong
  answer, falling short), `coin` (an envelope pays, a weekly deposit), `allocate` (a soft tick per ₱10 step on the
  budget sliders, rising in pitch as the allowance fills), `tick` (the last five seconds of a timer), `timeUp`,
  `message` (the seller writes), `win` (one note per star on the Result screen) and `lose` (0 stars), `unlock` (a
  new place on the map), `bark` (the Finale's dog, once each time it runs into view, and when tapped) and `cheer` (applause when the
  Certificate appears).
- **Phone buzzer:** a phone ringing on vibrate on a table (a buzzy motor with a wobble plus the clatter against the
  surface). The Prologue phone and the Chapter 3 suspicious text buzz in step with their shake animation
  (`useBuzz`), up to four times, and stop when the scene moves on.
- **Story music:** Ate Bea's "GOOD JOB!" placard (Chapter 4, after paying the safe shop) plays a short fanfare
  (`play('goodJob')`), and the same fanfare plays with the applause when the Certificate appears. It counts as music: it follows the Background music switch and volume, and the background
  loop dips while it plays.

To use recorded audio instead, replace the recipes in `createAudio.js`; the settings, hooks and UI stay the same.

## /break-ui (dev only)

`npm run dev -w @wais/client`, then open
<http://localhost:5173/?data=wide&screen=map&scene=done>. The toggle at the bottom switches worst-case names
(one letter, 14 W's, 14 letters with no space, 7 emoji, Vietnamese, CJK, Arabic, Cyrillic), screens, map scenes
(done, welcome back, broke), sync states (offline, refused) and the legacy prompt. It is loaded only in
development and never touches the real save.

Its first report found five breaks, all fixed: the map's "Congrats" tip overlapped the Next button for names of
about 7+ characters (the button now follows the bubble); unbroken wide names ran out of the tip and wrapped the
Final Stats heading over the badges (`overflow-wrap: anywhere`, and the card grows instead of a fixed height);
the save pill covered the map's Town Hall label (top-center on the map now); and names are isolated from the
surrounding text direction (`<bdi>` / U+2068 U+2069).
