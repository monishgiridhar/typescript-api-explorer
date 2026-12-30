# TypeScript API Explorer

A clean, type-safe developer dashboard built with **TypeScript**, **Next.js**, **React**, and **Tailwind CSS** that consumes the [JSONPlaceholder](https://jsonplaceholder.typicode.com/) public REST API.

> **Suggested GitHub Repository Description:**  
> `Type-safe REST API explorer built with TypeScript, Next.js, React, and Tailwind CSS — demonstrating discriminated unions, generic fetch wrappers, runtime type guards, and resilient async state management.`

---

## Project Overview

**TypeScript API Explorer** is designed as a practical, interview-ready demonstration of production-grade TypeScript and frontend API integration. It fetches users, user posts, and post comments from JSONPlaceholder using the native Fetch API, validates payloads at runtime using TypeScript type guards, and presents the data in a responsive, minimal developer dashboard.

## Features

- **Users Directory**: Fetches and renders users from `GET /users` in structured cards showing name, username, email, company, and city.
- **User Posts Inspection**: Selecting any user fetches their authored posts from `GET /posts?userId={id}` with automatic request cancellation (`AbortController`) when switching users rapidly.
- **On-Demand Post Comments**: Expanding any post lazily fetches comments from `GET /posts/{id}/comments`.
- **Search, Filter & Sort**: Filter users in real time across name, username, email, company, and city; narrow by city dropdown; and sort ascending/descending by Name, Username, Company, or City.
- **Manual Refresh & Observability**: Top-level and per-panel refresh controls with last-synced timestamps and live API request latency metrics.
- **Resilient Loading & Error States**: Skeleton loaders during fetches and structured error cards displaying error category (`NETWORK`, `HTTP`, `TIMEOUT`, `PARSE`, `VALIDATION`), HTTP status code, endpoint URL, and one-click retry.
- **Responsive Layout**: Two-column master-detail layout on desktop with a sticky posts panel, adapting cleanly to stacked single-column navigation on mobile.

## Technologies Used

- **TypeScript 5** (strict compiler settings, zero `any`)
- **Next.js 15** (App Router)
- **React 19**
- **Tailwind CSS 4**
- **Fetch API** with `AbortController` and timeout handling
- **Lucide React** for crisp UI icons
- **JSONPlaceholder** public REST API

## TypeScript Concepts Demonstrated

| Concept | Where It Is Used |
| --- | --- |
| **Interfaces & Nested Contracts** | `User`, `UserAddress`, `GeoCoordinates`, `UserCompany`, `Post`, `Comment` in `src/types/jsonPlaceholder.ts` |
| **Type Aliases** | `UserId`, `PostId`, `HttpMethod`, `UserSortField`, `SortDirection` in `src/types/` |
| **Optional Properties** | `phone?`, `website?`, `company?`, `statusCode?`, `endpoint?`, `previousData?` |
| **Discriminated Unions** | `ApiResult<T>` (`ok: true \| false`) and `AsyncState<T>` (`idle \| loading \| success \| error`) in `src/types/api.ts` |
| **Generics** | `fetchJson<T>`, `RequestOptions<T>`, `ApiResult<T>`, `AsyncState<T>` in `src/lib/api/client.ts` |
| **Runtime Type Guards** | `isUser`, `isUserArray`, `isPost`, `isPostArray`, `isCommentArray` in `src/lib/api/jsonPlaceholder.ts` |
| **Utility Types** | `Pick<User, ...>`, `Readonly<Record<...>>`, `Omit<ButtonHTMLAttributes<...>, "children">` |
| **Strict Compiler Flags** | `strict`, `noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch` in `tsconfig.json` |

## API Integration Architecture

All network traffic flows through a two-layer API module:

1. **Generic HTTP Client (`src/lib/api/client.ts`)**
   - Wraps `fetch()` in `fetchJson<T>(url, options)`.
   - Combines external `AbortSignal` cancellation with a configurable request timeout (`10s` default).
   - Explicitly checks `response.ok` to convert 4xx/5xx responses into typed `http` errors.
   - Catches malformed JSON (`parse`), network failures (`network`), timeouts (`timeout`), and cancellations (`abort`).
   - Runs an optional runtime type guard (`validate`) to ensure the response matches the expected TypeScript contract (`validation`).
   - Measures response latency with `performance.now()` and returns a discriminated union `ApiResult<T>`.

2. **Domain Endpoints (`src/lib/api/jsonPlaceholder.ts`)**
   - Exposes `fetchUsers`, `fetchPostsByUserId`, and `fetchCommentsByPostId`.
   - Pairs each endpoint with its corresponding runtime type guard (`isUserArray`, `isPostArray`, `isCommentArray`).

3. **Type-Safe React Hooks (`src/hooks/useUsers.ts`, `src/hooks/useUserPosts.ts`)**
   - Manage `AsyncState<T>` transitions cleanly.
   - Cancel stale in-flight requests via `AbortController` on unmount or rapid user switching.
   - Preserve `previousData` during manual refreshes so the UI remains usable even if a refresh fails.

## Project Architecture

```text
src/
├── app/
│   ├── globals.css                 # Tailwind CSS v4 setup & typography tokens
│   ├── layout.tsx                  # Root layout with Inter & JetBrains Mono fonts
│   └── page.tsx                    # Entry page rendering ApiExplorerDashboard
├── components/
│   ├── dashboard/
│   │   ├── ApiExplorerDashboard.tsx # Main stateful dashboard container
│   │   ├── Header.tsx               # Sticky header, status badge & global refresh
│   │   ├── PostCard.tsx             # Post card with lazy comment fetching
│   │   ├── SearchFilterBar.tsx      # Search input, city filter & sort controls
│   │   ├── StatsBar.tsx             # Live API metrics summary cards
│   │   ├── UserCard.tsx             # Selectable user card component
│   │   ├── UserList.tsx             # Grid container with loading/error/empty states
│   │   └── UserPostsPanel.tsx       # Selected user profile & posts inspector
│   └── ui/
│       ├── Badge.tsx                # Typed status/metadata badge
│       ├── Button.tsx               # Typed reusable button component
│       ├── ErrorState.tsx           # Structured API error alert with retry
│       └── LoadingSkeleton.tsx      # Skeleton loaders for user & post cards
├── hooks/
│   ├── useUsers.ts                  # Users fetching & refresh hook
│   └── useUserPosts.ts              # Selected user posts fetching hook
├── lib/
│   ├── api/
│   │   ├── client.ts                # Generic fetchJson<T> client & ApiRequestError
│   │   └── jsonPlaceholder.ts       # JSONPlaceholder endpoints & type guards
│   └── utils/
│       └── userFilters.ts           # Pure typed filtering, sorting & formatting helpers
└── types/
    ├── api.ts                       # ApiResult<T>, AsyncState<T>, filter & error types
    └── jsonPlaceholder.ts           # Domain interfaces (User, Post, Comment)
```

## Installation

### Prerequisites

- **Node.js** 18.18+ (tested with Node.js 24)
- **npm** 9+

### Setup

```bash
git clone https://github.com/<your-username>/typescript-api-explorer.git
cd typescript-api-explorer
npm install
```

## Running Locally

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server |
| `npm run typecheck` | Runs `tsc --noEmit` to verify strict TypeScript types |
| `npm run lint` | Runs ESLint with Next.js + TypeScript rules |
| `npm run build` | Builds the optimized production bundle |
| `npm run start` | Serves the production build locally |

## Screenshots

> Add screenshots of your running local instance here before submitting your portfolio link (e.g., `docs/screenshots/dashboard-desktop.png` and `docs/screenshots/dashboard-mobile.png`).

- **Desktop Dashboard**: Users directory with search/sort controls on the left and the selected user's posts and expandable comments on the right.
- **Mobile View**: Responsive stacked layout with full filtering and post inspection support.
- **Error Handling**: Structured error banner showing error type, HTTP status, endpoint URL, and a retry button.

## License

MIT
