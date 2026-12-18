# Cosmix Web - Project Documentation

## Project Overview

Cosmix Web is a modern social media web application built with Next.js 16, React 19, and TypeScript. It follows a feature-based architecture with shared components, UI components (shadcn/ui), and a clean separation of concerns. The app currently covers authentication, feed/posts/comments, explore, profiles, direct/group messaging, notifications, realtime updates, and cookie-based internationalization.

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 (strict mode) |
| UI Library | React 19 |
| Styling | Tailwind CSS v4 + CSS Variables |
| UI Components | shadcn/ui (New York style) |
| Icons | Lucide React |
| State Management | Zustand (auth and messaging UI state), TanStack React Query (server state) |
| HTTP Client | Axios (with credentials) |
| Forms | Controlled React state/hooks (no form library currently installed) |
| Image Upload | Cloudinary (server-only via Server Actions) |
| Internationalization | next-intl (cookie-based, English enabled) |
| Realtime | Native WebSocket client |
| Package Manager | npm (examples use npm; `pnpm-lock.yaml` is also present and should be reconciled) |

---

## Project Structure

```
cosmix-web/
├── public/                 # Static assets
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── (auth)/        # Auth route group (login, signup, verification, password recovery)
│   │   ├── (main)/        # Main app route group (feed, profile, explore, messages)
│   │   ├── [...rest]/     # Catch-all 404 route
│   │   ├── globals.css    # Global styles + CSS variables
│   │   ├── layout.tsx     # Root layout
│   │   ├── provider.tsx   # Context providers
│   │   ├── error.tsx      # Route error boundary
│   │   ├── global-error.tsx # Root error boundary
│   │   └── not-found.tsx  # 404 page
│   ├── components/
│   │   ├── layout/        # Layout components (sidebar, mobile-header)
│   │   ├── shared/        # Shared/reusable components
│   │   ├── ui/            # shadcn/ui primitive components
│   │   └── widgets/       # Composite widgets (composed of shared/ui)
│   ├── features/          # Feature-based modules
│   │   ├── auth/          # Authentication feature
│   │   │   ├── api/       # API services
│   │   │   ├── components/ # Feature-specific components
│   │   │   ├── hooks/     # React Query hooks
│   │   │   ├── lib/       # Token refresh helpers
│   │   │   ├── store.ts   # Zustand auth store
│   │   │   └── types.ts   # Feature types
│   │   ├── explore/       # Explore feature
│   │   │   └── components/
│   │   ├── feed/          # Feed/posts feature
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── lib/
│   │   │   └── types.ts
│   │   ├── messaging/     # Direct/group messaging feature
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── lib/       # Messaging query keys and helpers
│   │   │   ├── store.ts   # Messaging UI store
│   │   │   └── types.ts
│   │   ├── notifications/ # Notifications feature
│   │   │   ├── api/
│   │   │   └── hooks/
│   │   ├── profile/       # User profile feature
│   │   │   ├── api/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── types.ts
│   │   └── realtime/      # WebSocket client and realtime cache hook
│   │       ├── hooks/
│   │       ├── lib/
│   │       └── types.ts
│   ├── hooks/             # Global/shared hooks
│   ├── i18n/              # Locale config, request config, message loader
│   ├── lib/               # Core utilities & configuration
│   │   ├── api.ts         # Axios instance
│   │   ├── http.ts        # HTTP wrapper
│   │   ├── error.ts       # Error extraction
│   │   ├── infinite-query.ts # Shared infinite pagination and optimistic cache helpers
│   │   ├── utils.ts       # Utility functions (cn, dicebear, etc.)
│   │   ├── constants.ts   # App constants
│   │   ├── cloudinary.ts  # Server-side Cloudinary config
│   │   └── api.interceptor.ts
│   ├── messages/en/       # Translation namespaces
│   ├── types/             # Global/shared types
│   │   ├── user.ts
│   │   ├── notification.ts
│   │   ├── api.ts         # API response types
│   │   ├── common.ts
│   │   └── index.ts       # Barrel export
│   ├── actions/           # Server actions (media upload, locale)
│   └── proxy.ts           # Next.js proxy config
├── .env.example           # Environment variable template
├── tsconfig.json          # TypeScript config
├── eslint.config.mjs      # ESLint config
├── next.config.ts         # Next.js config
├── components.json        # shadcn/ui config
├── package.json
├── package-lock.json
└── pnpm-lock.yaml         # Duplicate lockfile; standardize package manager
```

---

## Architecture Principles

### 1. Feature-Based Organization
- Each feature (`auth`, `explore`, `feed`, `messaging`, `notifications`, `profile`, `realtime`) is self-contained
- Colocate: API, types, hooks, components per feature
- Barrel exports via `index.ts` for clean imports

### 2. Shared vs Feature-Specific
- `components/shared/` - Reusable business components (`IconButton`, `PasswordInput`, dialogs, avatars, etc.)
- `components/ui/` - Vendored shadcn/ui primitives; customize in place when needed (e.g., `Button`)
- `components/widgets/` - Composite components using shared + feature components
- `components/layout/` - Layout-level components (sidebar, headers)
- Feature components stay in `features/*/components/`

### 3. Layer Separation
```
UI Components → Hooks → Services → HTTP → API
```
- Components only consume hooks
- Hooks use services
- Services use http wrapper
- http wraps axios instance

---

## Coding Standards

### TypeScript
- **Strict mode enabled** - No `any`, prefer explicit types
- **Path aliases** - Use `@/*` for `src/*` imports
- **Interface over type** - For object shapes, prefer `interface`
- **Explicit return types** - For public APIs and hooks
- **Barrel exports** - Use `index.ts` files for clean imports

```ts
// Good
interface User {
  id: string;
  name: string;
}

// Avoid
type User = { id: string; name: string; };
```

### React Components
- **Function components** with explicit props interface
- **Default exports only for pages**, named exports for components
- **Client components** marked with `'use client'` at top
- **Server components** by default (no directive needed)
- **Props destructuring** with defaults

```tsx
// Good
interface ButtonProps {
  variant?: "primary" | "secondary";
  children: React.ReactNode;
}

export function Button({ variant = "primary", children }: ButtonProps) {
  return <button className={cn(styles[variant])}>{children}</button>;
}
```

### State Management
- **Server state**: TanStack React Query (useQuery, useMutation)
- **Client state**: React useState/useReducer
- **Global client state**: Zustand (auth store and messaging UI store)
- **No Context for server state** - Use React Query

### API Layer
- **Service objects** per feature (`authService`, `postService`, `messagingService`)
- **http wrapper** for consistent response handling (returns `data` directly)
- **Axios instance** with `withCredentials: true` for cookies
- **Auth interceptor** attaches the Bearer token and retries a `401` once after a single-flight refresh (`src/features/auth/lib/token-refresh.ts`)
- **Error extraction** via `extractApiError()` utility

```ts
// services/auth.service.ts
export const authService = {
  login: (data: LoginRequest) => http.post<LoginResponse>("/auth/login", data),
  me: () => http.get<MeResponse>("/users/me"),
};
```

### Hooks Pattern
```ts
// features/auth/hooks/useAuth.ts
export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (response) => {
      // side effects
    }
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => authService.me(),
    select: (data) => data.user,
  });
}
```

### Styling (Tailwind CSS v4)
- **CSS Variables** for theming (defined in `globals.css`)
- **OKLCH color space** for brand colors
- **Custom radius scale** (--radius = 1rem base)
- **No arbitrary values** - Use design tokens
- **cn() utility** for class merging (`clsx` + `tailwind-merge`)

```css
/* globals.css */
:root {
  --brand-primary: oklch(60.56% 0.219 292.72);
  --radius: 1rem;
}
```

```tsx
// Usage
<div className="bg-primary text-primary-foreground rounded-lg p-4" />
```

---

## Component Patterns

### UI Primitives (shadcn/ui)
Located in `components/ui/` - wrap Radix UI primitives
- Export all components from barrel file
- Use `data-slot` attributes for styling hooks
- Accept `className` prop for customization
- Customize primitives in place for shared behavior instead of adding wrappers

`Button` adds project-specific props and variants beyond stock shadcn:

```tsx
<Button variant="brand" loading={isSubmitting} loadingText="Posting…">
  Post
</Button>
```

- `variant="brand"` - primary brand CTA
- `loading` / `loadingText` - async state, spinner, and `aria-busy`
- `asChild` - render as a link or other element while keeping button styles

### Shared Components
Located in `components/shared/` - Reusable business components
- Accept `className` for customization
- Use `cn()` for class merging
- Document with JSDoc

- `IconButton` - icon-only button with a required `label` (used as `aria-label`/`title`)
- `PasswordInput` - password field with a visibility toggle

### Interactive Elements
- Prefer `Button`/`buttonVariants` and `IconButton` over native `<button>`.
- Use `variant="brand"` for primary CTAs and `loading` + `loadingText` for async actions.
- Icon-only actions use `IconButton` with a descriptive `label`.
- Use `Input`, `Textarea`, and `PasswordInput` for form fields. Hidden `<input type="file">` is the exception (native file pickers cannot be replaced).
- Feature-specific wrappers are fine when they remove real duplication (e.g., `ComposerActionButton` for feed composer icon actions).
- Do not add `cursor-pointer` to links, buttons, or `role="button"` elements; global base CSS covers those. Keep it only for uncovered elements (labels, dropdown menu items, clickable divs without a role).

### Global Base Styles
`src/app/globals.css` provides:
- Cursor rules for links, buttons, and `role="button"` elements (including disabled states)
- `color-scheme` light/dark, selection color, placeholder color, caret/accent colors
- Chrome autofill fix, tap highlight suppression, font smoothing
- `focus-visible` fallback for raw links/buttons
- `prefers-reduced-motion` guard

### Composite Widgets
Located in `components/widgets/` - Composed components
- Combine shared + feature components
- Self-contained with internal state management

---

## API Integration

### Environment
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/
# Optional: overrides the WebSocket URL derived from the API URL with /ws
NEXT_PUBLIC_WS_URL=ws://localhost:5000/ws
# Server-only: never expose this to the client
CLOUDINARY_URL=cloudinary://<api-key>:<api-secret>@<cloud-name>
```

### Endpoints (cosmix-api)
| Feature | Endpoints |
|---------|-----------|
| Auth | `/auth/login`, `/auth/register`, `/auth/logout`, `/auth/refresh`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password`, `/users/me` |
| Feed | `/posts`, `/posts?page=1&limit=20`, `/posts/user/:userId`, `/posts/:id/like`, `/posts/:id/comment`, `/posts/comment/:commentId/replies` |
| Explore | Uses the feed endpoint `/posts`; dedicated search API is not wired yet |
| Profile | `/users/me`, `/users/username/:username`, `/users/followers/:userId`, `/users/following/:userId`, `/users/follow/:userId`, `/users/unfollow/:userId` (`PATCH /users/me/preferences` is pending on the backend) |
| Messaging | `/conversations`, `/conversations/:id/messages`, `/conversations/direct`, `/conversations/group`, `/conversations/:id/read`, `/conversations/unread-count` |
| Notifications | `/notifications/me`, `/notifications/unread-count`, `/notifications/:id/read`, `/notifications/read-all` |
| Realtime | WebSocket `/ws` events: `notification`, `chat.message` |

### Query Conventions
- Page/limit as integers: `Math.floor(page)`, `Math.floor(limit)`
- Enabled option for conditional fetching
- Invalidate queries on mutations
- Infinite lists use `createInfiniteQueryOptions()` and `flattenInfinitePages()` from `src/lib/infinite-query.ts`
- Optimistic updates use `applyOptimisticUpdate()` so failures roll back to the previous cache
- Loading/error/empty states use the shared `QueryErrorState` and `EmptyState` components where available

---

## File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `UserAvatar.tsx`, `NotificationBell.tsx` |
| Hooks | camelCase + use | `useAuth.ts`, `useNotifications.ts` |
| Services | camelCase + Service | `auth.service.ts`, `notification.service.ts` |
| Types | PascalCase | `User.ts`, `Notification.ts` |
| Utils | camelCase | `utils.ts`, `error.ts` |
| Pages | lowercase | `page.tsx`, `layout.tsx` |

---

## Import Order

```tsx
// 1. React & external libraries
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

// 2. Internal aliases (@/)
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

// 3. Relative imports
import { Button } from "../ui/button";
import { useAuth } from "./hooks/useAuth";

// 4. Types (if not co-located)
import type { User } from "@/types";
```

---

## ESLint Rules

Extends: `eslint-config-next` (core-web-vitals + typescript)
- No custom rules beyond Next.js defaults
- Unused vars warning (prefix with `_` if intentional)
- No `any` allowed (strict TS)

---

## Git/Version Control

- **Branch naming**: `feature/`, `fix/`, `refactor/`, `chore/`
- **Commit messages**: Conventional commits (`feat:`, `fix:`, `chore:`)
- **No direct commits to main** - Use PRs

---

## Testing (Future)

- Unit tests: Vitest + React Testing Library
- E2E: Playwright
- Test files: `*.test.tsx` alongside source

---

## Deployment

- **Platform**: Vercel (recommended)
- **Build**: `npm run build`
- **Dev**: `npm run dev`
- **Lint**: `npm run lint`
- **Type check**: `npx tsc --noEmit`

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `tsconfig.json` | TypeScript config with path aliases |
| `eslint.config.mjs` | ESLint with Next.js config |
| `next.config.ts` | Next.js config (images, server actions) |
| `components.json` | shadcn/ui registry config |
| `.env.example` | Environment variable template |
| `src/app/provider.tsx` | Theme provider, React Query client, interceptor registration |
| `src/proxy.ts` | Cookie-based route redirects for auth and protected paths |
| `src/lib/utils.ts` | `cn()`, `dicebearUrl()`, `formatRelativeTime()` |
| `src/app/globals.css` | CSS variables, theme, Tailwind v4 |
| `src/lib/api.ts` | Axios instance with credentials |
| `src/lib/http.ts` | HTTP wrapper returning `.data` |
| `src/lib/error.ts` | `extractApiError()` and `getApiErrorStatus()` utilities |
| `src/lib/api.interceptor.ts` | Bearer token injection and `401` refresh retry |
| `src/features/auth/lib/token-refresh.ts` | Single-flight refresh, cooldowns, invalid-session redirect |
| `src/lib/infinite-query.ts` | Infinite pagination, cache patching, optimistic rollback helpers |
| `src/features/realtime/lib/realtime-socket.ts` | WebSocket connection, reconnect backoff, token refresh |
| `src/lib/cloudinary.ts`, `src/actions/upload.ts` | Server-side media validation and Cloudinary actions |
| `src/i18n/config.ts`, `src/i18n/request.ts` | Locale configuration and request-time messages |
| `src/messages/en/index.ts` | English message namespace assembly |
| `src/types/index.ts` | Global types barrel export |
| `src/components/shared/index.ts` | Shared component barrel export |
| `src/components/shared/query-error-state.tsx` | Shared page/block/inline query error state |
| `src/components/shared/icon-button.tsx` | Accessible icon-only button |
| `src/components/shared/password-input.tsx` | Password input with visibility toggle |
| `src/features/feed/components/composer/composer-action-button.tsx` | Shared feed composer icon action |

---

## Recent Features

### Shared Interactive Wrappers
- `Button` supports `variant="brand"`, `loading`, `loadingText`, and `asChild`
- `IconButton` enforces an accessible label for icon-only actions
- `PasswordInput` adds a visibility toggle for password fields
- `ComposerActionButton` removes duplicated feed composer icon-action styles
- Feed action buttons use `Button`/`IconButton`; no native `<button>` elements remain in `features/feed`

### Global Interaction Styles
- Cursor, selection, autofill, focus-visible, reduced-motion, and `color-scheme` defaults live in `globals.css`
- `cursor-pointer` is only kept on elements not covered by the global rules (labels, menu items, clickable divs without a role)

### Notifications System
- `NotificationBell` - Dropdown with click-to-fetch
- `useNotifications` - React Query hooks with `enabled` option
- Endpoints: `/notifications/me`, `/notifications/unread-count`
- Mobile (full-width) + Desktop (fixed width) responsive

### Mobile Header
- Auto-hide on scroll
- Search + Notification bell
- Uses shared `NotificationBell` with `width="mobile"`

### Search Card
- Desktop widget with search input + notification bell
- Uses `width="desktop"` variant

### Infinite Pagination and Query States
- `createInfiniteQueryOptions()` and `flattenInfinitePages()` in `src/lib/infinite-query.ts` unify paginated feeds, comments, replies, notifications, and messaging
- `useInfiniteScroll` loads the next page automatically
- `QueryErrorState` provides `page`, `block`, and `inline` variants with retry support
- Route-level `loading.tsx`, `error.tsx`, `global-error.tsx`, and `[...rest]` cover loading, failures, and unknown routes
- Post/comment likes use optimistic cache updates and roll back on failure; post/comment edits patch cached copies across relevant lists

### Authentication Refresh Resilience
- The Axios interceptor retries a `401` once after the single-flight `GET /auth/refresh` flow
- Auth endpoints (`/auth/refresh`, `/auth/login`, `/auth/register`) are excluded from automatic refresh
- Invalid refresh (`401`/`403`) clears the auth store and redirects to `/login?reauth=1`
- Temporary failures (`429`, `5xx`, network) use an exponential refresh cooldown (15 seconds to 5 minutes) and respect `Retry-After` without logging the user out
- `useApiErrorMessage` maps refresh failures to localized `auth.errors.*` messages

### Messaging and Realtime
- Direct and group conversations, paginated message history, unread counts, read state, and group management live under `src/features/messaging`
- `useRealtimeEvents` is mounted in the `(main)` layout
- `notification` events increment the cached unread count, invalidate notification queries, and show a toast
- `chat.message` events invalidate the affected conversation messages and conversation list
- `RealtimeSocket` refreshes an expiring token before connecting and reconnects with 1s-30s exponential backoff

### Internationalization and Themes
- Routes are unprefixed; the active locale comes from the `NEXT_LOCALE` cookie via `src/i18n/request.ts`
- English namespaces live in `src/messages/en/*.json` and are assembled in `src/messages/en/index.ts`
- Root layout sets `<html lang>` and `dir`; only English is enabled, with RTL helpers ready for future locales
- `user.preferredLocale` is synced to the locale cookie on the main layout (backend preferences endpoint pending)
- Theme supports light, dark, and system modes via `next-themes`

### Media Uploads
- Uploads and deletes use Server Actions in `src/actions/upload.ts` with server-only `CLOUDINARY_URL`
- Allowed folders: `cosmix/posts` (images up to 8 MB, videos up to 50 MB), `cosmix/avatars` and `cosmix/covers` (images up to 8 MB)
- `src/lib/cloudinary.ts` validates file types/sizes, returns a typed result envelope, and maps errors to friendly messages
- Failed drafts, profile edits, and message uploads clean up orphaned assets through the delete actions

### Explore and Profiles
- Explore reuses the infinite feed with search and sidebar panels for trending topics and suggested creators (static content pending API wiring)
- Profiles support own/public viewing, profile editing, avatar/cover upload, follower/following lists, follow/unfollow, and post gallery tabs

---

## Common Patterns Reference

### Creating a New Feature
1. Create `src/features/<feature>/`
2. Add `types.ts`, `api/<feature>.service.ts`
3. Add `hooks/use<Feature>.ts`
4. Add components in `components/`
5. Export via `index.ts`
6. Use in pages/widgets

### Adding a UI Component
1. Check `components/ui/` first (shadcn)
2. Extend the primitive in place for small shared behavior (e.g., `Button` variants/loading)
3. If reusable business logic: create in `components/shared/`
4. Export in `components/shared/index.ts`
5. Use `cn()` for className merging
6. Accept `className` prop

### API Call Pattern
```ts
// Service
export const featureService = {
  getData: (params) => http.get<Response>(`/endpoint?${params}`),
};

// Hook
export function useData(params, enabled = true) {
  return useQuery({
    queryKey: ["feature", params],
    queryFn: () => featureService.getData(params),
    enabled,
  });
}

// Component
function Component() {
  const { data, isLoading } = useData(params, shouldFetch);
  // render
}
```

---

## Performance Guidelines

- **Code splitting**: Automatic via Next.js App Router
- **Image optimization**: Next.js Image component + Cloudinary
- **Query caching**: QueryClient defaults disable window-focus refetch and cap retries; feature hooks set `staleTime` where needed (e.g. `useCurrentUser` uses 5 minutes)
- **Bundle analysis**: `npm run build` + inspect `.next/`
- **Avoid**: Large client components, unnecessary re-renders

---

## Accessibility

- Semantic HTML
- ARIA labels on interactive elements
- Icon-only actions use `IconButton` with a required `label`
- Async actions expose `aria-busy` via `Button` `loading`
- Expand/collapse controls use `aria-expanded`
- Focus visible states (global fallback + component rings)
- Color contrast (OKLCH ensures)
- Keyboard navigation

---

## Debugging Tips

1. **React Query Devtools** - Install browser extension
2. **Network tab** - Check API calls (withCredentials sends cookies)
3. **Console errors** - `extractApiError` normalizes error format
4. **TypeScript** - Run `npx tsc --noEmit` for type checking

---

*Document generated from project analysis. Update as project evolves.*