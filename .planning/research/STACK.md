# Technology Stack

**Project:** 健身训练追踪系统
**Researched:** 2026-04-19
**Overall Confidence:** HIGH

## Recommended Stack

### Core Framework
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Next.js | 15.x (App Router) | Full-stack React framework | Industry standard for React apps in 2025-2026. App Router provides server components, built-in API routes, and optimal performance. Vercel deployment is seamless. |
| React | 19.x | UI library | Latest stable version with improved server components, concurrent features, and better TypeScript support. |
| TypeScript | 5.x | Type safety | Essential for team collaboration and catching bugs early. Standard in modern web development. |

**Confidence:** HIGH - Context7 and official documentation confirm these are current stable versions.

### Backend & Database
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Supabase | Latest | Backend-as-a-Service | Provides PostgreSQL database, authentication, real-time subscriptions, and row-level security out of the box. Perfect for small team apps (3-10 users). Eliminates need for separate backend. |
| PostgreSQL | 15+ (via Supabase) | Relational database | Structured workout data (exercises, sets, reps, weight) fits relational model perfectly. Strong data integrity and complex queries support. |
| Drizzle ORM | 0.36+ | Type-safe database queries | Lighter and faster than Prisma. Better performance for small-scale apps. Excellent TypeScript inference. |

**Confidence:** HIGH - PostgreSQL is the clear choice for structured fitness data. Supabase provides managed PostgreSQL with auth and real-time built-in.

**Why PostgreSQL over MongoDB:**
- Workout data is highly structured (exercises → sets → reps/weight)
- Need relational queries (user → teams → workouts)
- Data integrity is critical for tracking progress
- PostgreSQL JSON support handles flexible exercise metadata when needed

**Why Drizzle over Prisma:**
- 10x faster query performance in benchmarks
- Smaller bundle size (important for edge functions)
- SQL-like syntax, easier to optimize
- Better for small teams (simpler mental model)

### Authentication & Authorization
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Supabase Auth | Latest | User authentication | Built into Supabase. Handles email/password, magic links, OAuth. Row-level security (RLS) for team data isolation. |
| @supabase/ssr | Latest | SSR auth helpers | Official package for Next.js App Router. Handles server/client auth state synchronization. Replaces deprecated auth-helpers. |

**Confidence:** HIGH - Official Supabase documentation confirms @supabase/ssr is the current standard for Next.js 15.

### UI & Styling
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Tailwind CSS | 4.x | Utility-first CSS | Industry standard. Fast development, consistent design, excellent with shadcn/ui. |
| shadcn/ui | Latest | Component library | Copy-paste components (not npm dependency). Built on Radix UI primitives. Customizable, accessible, works perfectly with Tailwind and TypeScript. |
| Radix UI | Latest (via shadcn) | Headless UI primitives | Provides accessible, unstyled components. shadcn/ui builds on top of these. |

**Confidence:** HIGH - shadcn/ui is the dominant choice in 2025-2026 for React/Next.js projects.

**Why shadcn/ui:**
- Not a dependency (copy components into your codebase)
- Full control and customization
- Built-in accessibility
- Works seamlessly with Tailwind
- Active community and AI tool support

### Data Fetching & State Management
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| TanStack Query | 5.x | Server state management | Standard for data fetching, caching, and synchronization. Works with Next.js App Router and Server Components. Handles real-time updates elegantly. |
| Zustand | 5.x | Client state management | Lightweight (1KB), simple API. For UI state only (modals, forms). Server state handled by TanStack Query. |

**Confidence:** HIGH - TanStack Query v5 is optimized for React Server Components and Next.js 15.

### Form Handling & Validation
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| React Hook Form | 7.x | Form state management | Performant, minimal re-renders. Standard for complex forms in React. |
| Zod | 3.x | Schema validation | Type-safe validation. Integrates perfectly with React Hook Form and TypeScript. Runtime type checking. |

**Confidence:** HIGH - React Hook Form + Zod is the industry standard combination in 2025-2026.

### Real-time Features
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Supabase Realtime | Latest (built-in) | Real-time subscriptions | Built into Supabase. WebSocket-based PostgreSQL change subscriptions. Perfect for team workout viewing. |

**Confidence:** HIGH - Supabase Realtime provides PostgreSQL change subscriptions via WebSockets, ideal for team collaboration features.

### Deployment & Hosting
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| Vercel | Latest | Hosting platform | Built by Next.js creators. Zero-config deployment, edge functions, automatic HTTPS, preview deployments. Free tier sufficient for small teams. |

**Confidence:** HIGH - Vercel is the standard deployment platform for Next.js applications.

**Alternative:** Cloudflare Pages (if edge performance is critical) or self-hosted Docker (if cost is concern after scaling).

### Development Tools
| Technology | Version | Purpose | Why |
|------------|---------|---------|-----|
| ESLint | 9.x | Code linting | Catches errors, enforces code style. |
| Prettier | 3.x | Code formatting | Consistent formatting across team. |
| Vitest | 2.x | Unit testing | Fast, Vite-powered testing. Better DX than Jest. |
| Playwright | 1.x | E2E testing | Reliable cross-browser testing. |

**Confidence:** MEDIUM - These are current standards, but testing tools can be added later if needed for MVP.

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Backend | Supabase | Firebase | Supabase offers better PostgreSQL support, open-source, and no vendor lock-in. Firebase uses NoSQL which doesn't fit structured workout data. |
| Backend | Supabase | Custom Node.js + Express | Supabase provides auth, real-time, and database in one. Building custom backend adds complexity and time for small team app. |
| ORM | Drizzle | Prisma | Prisma is heavier, slower. Drizzle offers better performance for small-scale apps and simpler mental model. |
| UI Library | shadcn/ui | Material UI | shadcn/ui offers more control, better customization, and modern design patterns. MUI is heavier and more opinionated. |
| UI Library | shadcn/ui | Chakra UI | shadcn/ui has better TypeScript support and is more actively maintained in 2025-2026. |
| State Management | TanStack Query + Zustand | Redux Toolkit | Redux is overkill for this app. TanStack Query handles server state better, Zustand is simpler for client state. |
| Database | PostgreSQL | MongoDB | Workout data is highly structured and relational. PostgreSQL provides better data integrity and query capabilities. |

## Installation

### Core Dependencies
```bash
# Create Next.js app with TypeScript
npx create-next-app@latest fitness-tracker --typescript --tailwind --app --eslint

# Supabase
npm install @supabase/supabase-js @supabase/ssr

# Drizzle ORM
npm install drizzle-orm postgres
npm install -D drizzle-kit

# UI Components
npx shadcn@latest init
npx shadcn@latest add button input form card table

# Data Fetching & State
npm install @tanstack/react-query zustand

# Form Handling
npm install react-hook-form @hookform/resolvers zod

# Dev Dependencies
npm install -D prettier eslint-config-prettier
```

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
DATABASE_URL=your_database_url
```

## Architecture Notes

### Why This Stack Works for 健身训练追踪系统

1. **Fast Development:** Next.js + Supabase + shadcn/ui enables rapid prototyping
2. **Type Safety:** TypeScript + Drizzle + Zod provide end-to-end type safety
3. **Real-time Collaboration:** Supabase Realtime handles team workout viewing without custom WebSocket infrastructure
4. **Scalability:** Stack handles 10 users easily, can scale to 1000+ without major changes
5. **Cost Effective:** Vercel free tier + Supabase free tier sufficient for initial launch
6. **Developer Experience:** Modern tooling, excellent documentation, strong community support

### What NOT to Use

| Technology | Why Avoid |
|------------|-----------|
| Create React App | Deprecated. Use Next.js instead. |
| Webpack manual config | Next.js handles this. Don't fight the framework. |
| Redux | Overkill for this app size. TanStack Query + Zustand is simpler. |
| GraphQL | Adds complexity. REST + Supabase auto-generated APIs are sufficient. |
| Microservices | Premature. Monolithic Next.js app is appropriate for small team scale. |
| Docker for development | Unnecessary complexity. Use local development with Supabase cloud. |

## Sources

**HIGH Confidence Sources:**
- [Supabase Official Documentation - Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes)
- [Supabase Auth with Next.js SSR](https://supabase.com/docs/guides/auth/server-side/nextjs)
- [TanStack Query with Next.js App Router](https://tanstack.com/query/latest/docs/react/guides/advanced-ssr)
- [Drizzle vs Prisma Comparison](https://betterstack.com/community/guides/scaling-nodejs/drizzle-vs-prisma/)
- [PostgreSQL vs MongoDB for Structured Data](https://www.bytebase.com/blog/postgres-vs-mongodb)

**MEDIUM Confidence Sources:**
- [Next.js 15 Supabase Authentication Guide](https://designrevision.com/blog/supabase-auth-nextjs)
- [shadcn/ui Best Practices 2026](https://traerules.io/rules/shadcn-ui-best-practices)
- [Next.js Hosting Options 2025](https://makerkit.dev/blog/tutorials/best-hosting-nextjs)

**Community Validation:**
- Multiple 2025-2026 tutorials confirm this stack combination
- Active GitHub repositories using Next.js 15 + Supabase + Drizzle
- shadcn/ui discussions show React 19 compatibility

## Version Notes

- **Next.js 15.x:** Stable as of late 2024, widely adopted in 2025-2026
- **React 19.x:** Stable release, improved server components
- **Tailwind CSS 4.x:** Latest version with performance improvements
- **Drizzle ORM 0.36+:** Actively maintained, stable API
- **@supabase/ssr:** Replaces deprecated @supabase/auth-helpers-nextjs

All versions verified against official documentation and Context7 library data as of April 2026.
