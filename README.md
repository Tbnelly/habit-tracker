# Habit Tracker PWA

A mobile-first Progressive Web App for tracking daily habits, built with Next.js, React 19, TypeScript, and Tailwind CSS v4. All persistence is local via `localStorage`. No external APIs or databases.

---

## Project Overview

Habit Tracker lets users:
- Sign up and log in with email and password
- Create, edit, and delete daily habits
- Mark habits complete for today and view live streak counts
- Retain all state across page reloads
- Install the app to their home screen as a PWA
- Load the cached app shell while offline

---

## Setup

```bash
git clone <repo-url>
cd habit-tracker
npm install
npx playwright install chromium
```

---

## Run

```bash
npm run dev      # http://localhost:3000
npm run build
npm run start
```

---

## Tests

```bash
npm run test:unit          # Vitest unit tests + coverage
npm run test:integration   # Vitest integration/component tests
npm run test:e2e           # Playwright E2E (auto-starts server)
npm run test               # All of the above in sequence
```

Coverage report generated at `coverage/index.html`. Minimum threshold: 80% for `src/lib/**`.

---

## Local Persistence Structure

| Key | Type | Description |
|---|---|---|
| `habit-tracker-users` | `User[]` | All registered users |
| `habit-tracker-session` | `Session \| null` | Active session |
| `habit-tracker-habits` | `Habit[]` | All habits across all users |

Dashboard filters habits by `userId` so each user sees only their own.

---

## PWA Support

- **`public/manifest.json`** — app name, icons (192/512), start_url, standalone display
- **`public/sw.js`** — service worker registered on load; pre-caches app shell on install; network-first fetch with cache fallback for offline support
- After one load, the app shell renders offline without crashing

---

## Trade-offs

| Area | Limitation |
|---|---|
| Auth security | Passwords stored in plain text in localStorage (local-only prototype) |
| Session expiry | No expiry — session persists until explicit logout |
| Multi-device | No sync across browsers/devices |
| Frequency | Only `daily` implemented per spec |

---

## Test File Map

| File | Behavior |
|---|---|
| `tests/unit/slug.test.ts` | `getHabitSlug` — lowercase, hyphenated, trims, strips special chars |
| `tests/unit/validators.test.ts` | `validateHabitName` — empty, too long, valid trimmed value |
| `tests/unit/streaks.test.ts` | `calculateCurrentStreak` — consecutive days, gaps, duplicates, zero cases |
| `tests/unit/habits.test.ts` | `toggleHabitCompletion` — add/remove, immutability, no duplicates |
| `tests/integration/auth-flow.test.tsx` | Signup/login forms — session creation, duplicate email, wrong credentials |
| `tests/integration/habit-form.test.tsx` | Dashboard CRUD — validation, create, edit preserves fields, delete confirm, streak toggle |
| `tests/e2e/app.spec.ts` | Full browser flows — splash, guards, signup, login, create habit, streak, reload, logout, offline |
