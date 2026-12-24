# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Start development server:**
```bash
npm run mock-api   # sample data on http://localhost:8787/v1 (or the real API locally)
npm start
```
Vite dev server on http://localhost:3000 with hot reload (`npm start -- --host` to reach it from other devices). The mock API in `scripts/mock-api.js` must keep returning the same format as the real API (see README "API"). `docs/transport-rest.md` explains how to run a private copy with transport.rest.

**Run tests:**
```bash
npm test
```
Uses Vitest with React Testing Library (`npm run test:watch` re-runs on changes). For single test file:
```bash
npm test -- ComponentName.test.jsx
```

**Lint:**
```bash
npm run lint
```
ESLint with the config in `eslint.config.mjs`.

**Build for production:**
```bash
npm run build
```
Creates optimized production build in `build/` directory (Vite, configured in `vite.config.mjs`). The deploy workflows upload this folder.

The tooling needs Node 22.22+ or 24.15+; the workflows use Node 24. Files that contain JSX must end in `.jsx`.

## Application Architecture

This is a React 18 application that creates a customizable BVG (Berlin public transport) departure board. The app fetches live departure data from its own API at `api.weilsiedichlieben.de/v1` and displays it in a format suitable for tablets/monitors.

### Core Architecture Patterns

**State Management:**
- All critical state lives in `App.jsx` (stations, settings, UI visibility)
- Cookie-based persistence for user preferences (with GDPR consent)
- URL parameters for shareable configurations
- Departures are fetched every 120 seconds; the countdown runs locally in between (see "Real-time Features")

**Component Hierarchy:**
```
App (main state manager)
├── Settings (configuration panel)
│   ├── SettingsModal (station editing)
│   └── StationFinder (station search/add)
├── Notice / NoticeSticker (header notice from notice.json)
├── DepartureDisplay (main view)
│   └── DepartureTable (departure list)
├── DonationDisplay, CookieBanner, LegalModals
```

**Data Flow:**
- Unidirectional: props down, callbacks up
- Station configurations flow from App → Settings → StationFinder
- Real-time departure data flows from API → DepartureDisplay → DepartureTable
- `src/api/toColumnData` converts API departures into the row format of `DepartureTable`

### Key APIs and Endpoints

**weilsiedichlieben API** (`https://api.weilsiedichlieben.de/v1`):
- All calls go through `src/api/` (`searchStations`, `getDepartures`, `isAlive`). Components never call `fetch` for timetable data.
- Base URL from `VITE_API_BASE_URL`: `.env.development` points to a local API on `http://localhost:8787/v1`, `.env.production` to the deployed one.
- Endpoints: `/health`, `/stations?q&lang`, `/departures?stop&products&offset&results&direction&remarks&lang`.
- Always build query parameters in the fixed order used in `src/api/index.js`; the API caches by full URL.
- Errors are `{ error: { code, message } }`. `isUnavailableError` (network, 429, 503) drives the "API not available" hint in `App`.
- Station IDs are 9 digits (`900100003`). A cancelled departure becomes `when: null` in the table rows.
- The API itself lives in a separate repository. Only document what a browser can see here: address, endpoints, fields. No details about how the API works internally.

### Header Notice

- `src/notice.js` loads `/notice.json` from the web server (on start and every 30 minutes) and checks it; `Components/Notice.jsx` renders it in the header as a framed box, `Components/NoticeSticker.jsx` as a sticker (`"style": "sticker"`, looks in `index.css`).
- `link` makes the notice tappable (`getNoticeLink`; `linkAndroid` for Android). While auto-hide is on, notices with a link are left out. No external scripts or images and no tracking: images come from the own web server.
- The file is maintained via FTP and is not in the repository; the commented example `docs/notice/notice.json` lists all fields and is served by the `dev-notice` plugin in `vite.config.mjs` in development (see README "Header notice").
- Closing stores the notice `version` in the `noticeVersion` cookie (only with consent); a different version shows it again.

### Christmas Skin

- From December 1st to 31st (device local time, `src/season.js`) the header logo wears a Santa hat, snow lies on the grey table header row and flakes fall through the header. While auto-hide has slid header and footer away, the snow fades out (`uiVisible` is passed down to `DepartureTable`). A small decorated U8 in the style of a wooden toy train glides along the bottom of the header row from left to right, stops for 3 seconds just left of the heart logo, drives on and then pauses 30 seconds (about 19 seconds per run, 13 on mobile); it runs behind icons and logo. The stop position depends on where the logo sits (see the comment in `index.css`). All parts are in `Components/Christmas.jsx`; flakes and train are CSS animations in `index.css` (no timers). With reduced motion the flakes stand still and the train stays away.
- `useChristmasSeason` checks the date again every hour, so a board running for days switches on and off without a reload. It makes no request.

### Station Configuration Schema

Each station object contains:
```javascript
{
  id: "stationId",
  value: "Station Name",
  suburban: true,    // S-Bahn
  subway: true,      // U-Bahn
  tram: true,        // Tram
  bus: true,         // Bus
  ferry: true,       // Ferry
  express: true,     // Express
  regional: true,    // Regional
  when: 0,           // minutes delay filter
  results: 4,        // number of departures
  destination: { id, name } // optional direction filter
}
```

### Internationalization

Uses `dictionary.js` with `getTranslation(language, "key")` function. Supports German (de) and English (en).

### Testing Approach

- Component tests using React Testing Library
- Mocks for external dependencies (matchMedia)
- Components mock `../api` instead of `fetch`; `src/api/index.test.js` covers URLs and the row conversion
- Tests use Vitest globals (`vi.fn`, `vi.mock`, `vi.useFakeTimers`); a mocked component module returns `{ default: ... }`
- Vitest resets mocks before each test (`mockReset` in `vite.config.mjs`), so set mock implementations in `beforeEach`
- `src/setupTests.js` lets `waitFor`/`findBy` advance fake timers
- Test files follow `ComponentName.test.jsx` naming (`.test.js` without JSX)
- Focus on user interactions and rendering behavior

### Cookie and Privacy Handling

The app implements GDPR-compliant cookie consent:
- Cookie banner appears on first visit
- Settings persistence only with user consent
- Manual cookie reset option in settings
- All cookies expire after one year

### Real-time Features

- `DepartureDisplay` fetches departures on load, when stations, language or remark settings change, and then every 120 seconds. This reduces load on the API; do not shorten the interval or add further periodic requests.
- Between fetches the countdown is recomputed every 10 seconds from the departures already loaded (`toColumnData(departures, now)`), without a request. A departure whose time has passed stays as "now" for 50 seconds (`DEPARTED_GRACE_MS`) and is then removed without waiting for the next fetch. If all loaded departures have left, the board shows the loading text; "no departures" only appears when the API returned none.
- Auto-hide UI for kiosk mode (mouse movement detection)
- Pulse animation on header logo every 5 seconds