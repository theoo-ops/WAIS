<p align="center">
  <img src="docs/wais-banner@2x.png" alt="WAIS" width="2000">
</p>

## Project Overview

**WAIS** is a web-based adventure game that teaches **financial and digital literacy** through play. The player
creates a character and spends one month in **Brightville**, a small town where every place on the map holds a
real-life money lesson. Each place is a short story scene followed by a mini-game, and each finished place
unlocks the next one.

| Chapter | Place | What the player learns |
| --- | --- | --- |
| 1 | Grocery | Needs versus wants: catch what is on the list and stay within the budget |
| 2 | Home | Budgeting a weekly allowance into envelopes (food, transport, savings, fun) |
| 3 | Internet Cafe | Spotting phishing emails, red flags and unsafe links |
| 4 | Mall | Recognizing an online shopping scam and paying safely |
| 5 | Bank | Setting a savings goal, strong passwords and keeping an OTP private |
| 6 | Town Hall | Reading a payslip: SSS, PhilHealth, Pag-IBIG and withholding tax (TRAIN Law) |
| Finale | Brightville | Final stats and a Certificate of Completion |

Players earn stars, XP and badges, can replay any finished mini-game, and their progress is saved online so they
can continue later.

**Built with:** React 18, Vite and Tailwind CSS (the game), Node.js with Express 5 (the API), PostgreSQL (the
database), and a shared game-rules package written in plain JavaScript. It is deployed on Vercel with a Neon
PostgreSQL database.

## Purpose of the Project (Why It Was Developed)

Many young Filipinos receive their first allowance, first online purchase or first salary without being taught
how to handle it. Lessons about budgeting, scams and payslips are usually given as lectures or handouts, which
are easy to forget. WAIS was developed to:

- **Make financial literacy practical.** Players do not just read about budgeting; they divide an allowance,
  live through a week and see what happens when an envelope runs dry.
- **Build scam awareness.** Phishing emails, fake links and online-seller scams are presented the way they appear
  in real life, so players learn the warning signs before they meet them for real.
- **Explain the payslip.** Chapter 6 uses the actual Philippine contribution and tax rules so first-time workers
  understand where their pay goes.
- **Keep learners engaged.** Short chapters, stars, badges, sounds and a story give players a reason to finish
  and to replay for a better score.
- **Apply sound software design.** The project also serves as a study of the hexagonal (ports and adapters)
  architecture, server-side scoring and safe handling of player data.

## Beneficiaries (Who Will Benefit)

- **Students (senior high school and college)** who are starting to manage allowances, shop online and prepare
  for their first job.
- **Young and first-time workers** who want to understand their payslip deductions and income tax.
- **Teachers and schools** who need an interactive activity for financial literacy, Araling Panlipunan, TLE or
  ICT classes. The game runs in any browser, and a shared computer can remove the previous player's saved game.
- **Parents and families** who want a simple way to talk about saving, budgeting and online safety at home.
- **Developers and IT students** who can use the codebase as a working example of hexagonal architecture with
  React, Express and PostgreSQL.

## Sample Demonstration

| | |
| --- | --- |
| ![Create your character](docs/screenshots/character.png) | ![Brightville town map](docs/screenshots/map.png) |
| **Create Your Character.** Pick a character and enter a name. | **Town map.** Places unlock one by one; the player is greeted after time away. |
| ![Chapter 4 scam chat](docs/screenshots/scam-chat.png) | ![Chapter 6 payslip rules](docs/screenshots/payslip.png) |
| **Chapter 4: Scam Chat.** Decide how to answer a pushy online seller. | **Chapter 6: Payslip & Taxes.** The star rules shown before the timed quiz. |

![Certificate of Completion](docs/screenshots/certificate.png)

**Certificate of Completion.** Finishing all six places awards the Brightville Graduate certificate.

**Sample play-through:**

1. Press **Start**, choose a character and enter a name.
2. Watch the prologue, then tap **Grocery** on the map. Catch the items on the list and avoid the wants.
3. The Result screen shows stars, XP, badges and an explanation, and unlocks the next place.
4. Continue through Home, Internet Cafe, Mall, Bank and Town Hall.
5. View your final stats and receive the certificate. Close the tab at any time; **Continue** brings you back.

## How to Run the Project

### Requirements

- [Node.js](https://nodejs.org/) 20.19 or newer (or 22.12+)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), for the local PostgreSQL database
  (optional, see the no-database option below)

### Steps

1. **Install the dependencies** in the project folder:

   ```powershell
   npm install
   ```

2. **Create a `.env` file** in the project folder with these local settings (they match `docker-compose.yml` and
   are not secrets):

   ```
   PORT=3001
   CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   DATABASE_URL=postgres://wais:wais_local_dev@localhost:5432/wais
   MIGRATE_ON_START=true
   VITE_GATEWAY=http
   VITE_API_URL=http://localhost:3001
   ```

3. **Start the database** (Docker Desktop must be running):

   ```powershell
   docker compose up -d
   ```

4. **Start the game and the API:**

   ```powershell
   npm run dev
   ```

5. Open **<http://localhost:5173>** in your browser. The API runs on <http://localhost:3001>.

**Play without a database:** this runs the same game rules inside the browser and saves to the browser only.

```powershell
npm run dev:local
```

### Other commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs all automated tests (game rules, API, database and client) |
| `npm run lint:arch` | Checks that the code follows the hexagonal dependency rule |
| `npm run build` | Builds the game for production |
| `npm run db:migrate` | Applies the database migrations |

Deployment to Vercel, the API reference and the design decisions are in **[docs/TECHNICAL.md](docs/TECHNICAL.md)**.

## File Structure

```
WAIS/
├── client/                    The game (React 18 + Vite + Tailwind)
│   ├── public/audio/          Recorded sound effects (CC0) and credits
│   ├── src/
│   │   ├── screens/           Title, character, prologue, chapters ch1–ch6, finale
│   │   ├── components/        Shared UI: town map pieces, characters, dialogs, settings
│   │   ├── data/              Story text and how-to-play copy per chapter
│   │   ├── audio/             Music and sound effects (Web Audio)
│   │   ├── store/             Game store: saving, syncing and the offline queue
│   │   ├── ports/             ProgressGateway: what the game needs from storage
│   │   ├── adapters/          HTTP gateway (API) and local gateway (browser storage)
│   │   ├── App.jsx            Screen flow
│   │   └── main.jsx           Composition root: picks and wires the adapters
│   └── test/                  Client tests
├── packages/core/             Shared game rules (pure JavaScript, no frameworks)
│   ├── domain/                Rules and scoring per place, progress, badges, errors
│   ├── application/           Use cases and the ports they need
│   ├── testing/               In-memory adapters and contract tests
│   └── test/                  Rule and use-case tests
├── server/                    The API (Node.js + Express 5)
│   ├── src/
│   │   ├── adapters/inbound/http/      Routes, input validation, error handling, player tokens
│   │   ├── adapters/outbound/postgres/ Database repositories and SQL migrations
│   │   ├── adapters/outbound/system/   Clock, ID and token generators
│   │   ├── config/            Environment settings and the composition root
│   │   ├── main.js            Starts the API locally
│   │   └── serverless.js      Entry point for Vercel
│   └── test/                  API and database tests
├── api/index.js               Vercel function that serves the API
├── docs/                      Technical notes, architecture diagram, screenshots
├── docker-compose.yml         Local PostgreSQL database
├── vercel.json                Vercel build and routing settings
└── package.json               Workspace scripts (dev, test, build, lint:arch)
```

## System Architecture

![WAIS hexagonal architecture diagram](docs/architecture-hexagon.svg)

WAIS follows the **hexagonal architecture**, also called **ports and adapters**. The idea is to keep the most
important part of the program, the game rules, in the center and protect it from technical details such as the
web framework, the database or the browser.

- **Domain (center).** What the game *is*: how stars, XP, badges, the wallet and unlocks are computed for every
  place. It is plain JavaScript in `packages/core/domain` and does not know that React, Express or PostgreSQL
  exist.
- **Application (middle ring).** What a player *can do*: create a player, start a session, submit a result, view
  final stats. Each action is a use case. The use cases describe what they need through **ports**, for example
  "a place to store progress" or "a clock", without saying how.
- **Adapters (outer ring).** How the game *talks to the world*. Each adapter plugs into a port:
  - the **HTTP adapter** (Express) turns web requests into use cases;
  - the **local gateway** runs the same use cases inside the browser for offline or development play;
  - the **Postgres adapter** stores players and progress in the database;
  - the **system adapter** provides the time, new IDs and secure player tokens.

**The dependency rule:** arrows only point inward. Adapters depend on the core, never the other way around. Only
two files, the composition roots `server/src/config/container.js` and `client/src/main.jsx`, connect the pieces.
`npm run lint:arch` checks this rule automatically.

**Why this design?**

- **One set of rules, used everywhere.** The browser shows results instantly with the same rules the server
  uses, so the two always agree.
- **Fair scoring.** The browser sends only what the player did; the server recomputes the stars and XP, so scores
  cannot simply be edited.
- **Easy to change and test.** The database can be swapped (PostgreSQL, browser storage, or in-memory for tests)
  without touching a single game rule. The project has 270 automated tests.

## Project Members

| Member | GitHub | Role |
| --- | --- | --- |
| De Castro, Aaron Rovic D. | chapsuy | Game design, Story Scenes, QA |
| Orquinaza, Marylein L. | yamahoera | Frontend, UI/UX, QA |
| Perez, Gabriel Theodore D. | theooo | Backend, Architecture and Deployment |

### Contributions

- **De Castro, Aaron Rovic D.** designed the chapters and their scenes: Chapters 1 to 6 and the Finale, the town map
  and its vehicles, the characters with their expressions, hands and shoes, the cafe and mall store designs, the
  running aspin, the "Before you start" guides, and the broke and welcome-back scenes.
- **Orquinaza, Marylein L.** created the frontend, the part of WAIS that players see and interact with, using
  React, Vite and Tailwind CSS. She built the screens and connected them into one game flow: the title screen, How
  to Play, Create Your Character, the prologue, the town map, each chapter's story and mini-game screens, the
  Result screen, and the Finale with its final stats and certificate. She made the mini-game interfaces, including
  the item-catching grocery run, the budget sliders and week planner, the phishing email inbox, the online-seller
  chat, the bank savings and password screens, and the timed payslip quiz. As UI/UX lead she shaped the
  Brightville look shared by every screen, with its colors, rounded fonts, buttons, cards and dialogs, along with
  the XP bar, wallet and Bag, the star ratings and answer feedback, and simple navigation such as Back to Title and
  Retry. She also made the game screen scale to fit laptops and phones, added keyboard controls, focus on each new
  screen and reduced motion for players who turn animations down, and played through every chapter as QA to find
  bugs, layout problems and confusing steps before release.
- **Perez, Gabriel Theodore D.** converted the game into the full-stack hexagonal system: the shared core rules,
  the Express API, the PostgreSQL database and migrations, server-side scoring, offline saving, player tokens and
  privacy fixes, the Vercel and Neon deployment, music and sound effects, map replays, the Chapter 6 tax table and
  timer, and the automated tests.

## Acknowledgements

We sincerely thank **Ma'am Darlene** for her guidance, patience and encouragement throughout the development of
this project. Her feedback helped shape WAIS into a game that is both educational and enjoyable.

We also thank our classmates and playtesters for trying the game and sharing their suggestions, and the creators
of the open-source tools that made this project possible: React, Vite, Tailwind CSS, Express, PostgreSQL,
Vitest and the CC0 sound recordings credited in `client/public/audio/`.
