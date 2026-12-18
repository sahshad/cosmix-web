# Cosmix Web

Next.js frontend for the Cosmix social platform.

## Overview

Cosmix Web is a TypeScript application built with the Next.js App Router. It provides a social feed with media posts and threaded comments, user profiles and discovery, direct and group messaging, notifications, and real-time updates.

The codebase follows a feature-based architecture: domain logic and UI live under `src/features`, shared UI primitives and patterns live under `src/components`, and cross-cutting infrastructure lives under `src/lib`.

## Features

### Authentication

- Login, signup, email verification, and forgot/reset password flows
- Cookie-backed session refresh with single-flight token renewal
- Re-authentication redirect handling and route guards

### Feed and Comments

- Infinite feed with automatic next-page loading
- Post composer with image and video attachments
- Post editing and deletion
- Comments and nested replies
- Optimistic like updates with rollback on failure

### Profiles and Discovery

- Personal and public user profiles
- Profile editing with avatar and cover uploads
- Follower and following lists
- Follow/unfollow actions
- Post galleries and profile tabs
- Explore feed with search and discovery panels

### Messaging and Notifications

- Direct and group conversations
- Paginated message history and unread counts
- Read state and group management
- Notification bell with paginated notifications
- Mark-one-read and mark-all-read actions
- Real-time notification and chat updates over WebSocket

### Platform

- Shared loading, error, empty, and retry states
- Light, dark, and system themes
- `next-intl` internationalization with cookie-based locale selection
- Server-side Cloudinary uploads and cleanup

## Technology Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 (strict) |
| UI | React 19, Tailwind CSS v4, shadcn/ui, Radix UI, Lucide React |
| Data fetching | TanStack React Query v5, Axios |
| Client state | Zustand |
| Realtime | Native WebSocket |
| Internationalization | `next-intl` |
| Theming and feedback | `next-themes`, Sonner |
| Media | Cloudinary via Next.js Server Actions |
| Linting | ESLint 9 with `eslint-config-next` |

## Getting Started

### Prerequisites

- Node.js 20.9 or newer
- npm
- A running Cosmix API instance
- A Cloudinary account for media uploads

### Installation

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

On macOS or Linux, use `cp .env.example .env.local` instead of `Copy-Item`.

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

| Variable | Required | Scope | Description |
|----------|----------|-------|-------------|
| `NEXT_PUBLIC_API_BASE_URL` | Yes | Client | Base URL for the Cosmix API, including the `/api/` prefix. Example: `http://localhost:5000/api/`. |
| `NEXT_PUBLIC_WS_URL` | No | Client | Explicit WebSocket URL. If omitted, it is derived from the API URL using the `/ws` path. |
| `CLOUDINARY_URL` | Yes | Server | Cloudinary connection string. Never expose it with a `NEXT_PUBLIC_` prefix. |

See [`.env.example`](./.env.example) for the template.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit` | Run TypeScript type checking. |

An automated test runner is not currently configured.

## Architecture

```text
src/
├── actions/       # Server Actions for media upload/delete and locale updates
├── app/           # App Router routes, layouts, providers, and error boundaries
│   ├── (auth)/    # Login, signup, verification, and password recovery
│   └── (main)/    # Feed, explore, messages, and profile routes
├── components/    # layout/, shared/, ui/, and widgets/
├── features/      # auth, explore, feed, messaging, notifications, profile, realtime
├── hooks/         # Shared React hooks
├── i18n/          # Locale configuration and request helpers
├── lib/           # Axios/HTTP, query helpers, errors, Cloudinary, utilities
├── messages/en/   # English translation namespaces
└── types/         # Shared TypeScript types
```

Key architectural conventions:

- Feature modules own their API services, hooks, components, types, and stores.
- Components consume hooks; hooks call services; services use the shared `http` wrapper.
- Axios attaches the access token and retries `401` responses through a single-flight refresh flow.
- React Query manages server state, with shared helpers for infinite pagination, cache patching, and optimistic updates.
- `src/proxy.ts` redirects based on the refresh cookie for auth and protected routes.
- Real-time events invalidate or update the affected React Query caches.

## Documentation

See [`PROJECT_DOCS.md`](./PROJECT_DOCS.md) for coding standards, component patterns, API and query conventions, authentication behavior, real-time updates, internationalization, media handling, and implementation details.

## Current Limitations

- Automated tests and a test script are not yet configured.
- The repository currently contains both `package-lock.json` and `pnpm-lock.yaml`; the documented commands use npm pending package-manager standardization.
- Only English is enabled; RTL support is prepared for additional locales.
- Explore discovery widgets and some navigation actions are presentational pending backend or product support.
