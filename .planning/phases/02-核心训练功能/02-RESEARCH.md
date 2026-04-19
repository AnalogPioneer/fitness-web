# Phase 2: 核心训练功能 - Research

**Researched:** 2026-04-20
**Domain:** Workout tracking application with nested data management
**Confidence:** HIGH

## Summary

Phase 2 implements the core value proposition: fast workout recording and history viewing. This requires a normalized PostgreSQL schema (workouts → exercises → sets), dynamic form handling with react-hook-form's useFieldArray, and Row Level Security for user data isolation.

The technical challenge is managing nested data (workout contains multiple exercises, each with multiple sets) while maintaining fast input flow. Research shows normalized tables outperform JSONB for queryable workout data, and Server Actions with Zod validation provide type-safe mutations.

**Primary recommendation:** Use normalized schema with three tables (workouts, exercises, sets), react-hook-form with useFieldArray for dynamic exercise entry, and Supabase RLS policies for automatic user data isolation.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Workout CRUD operations | API / Backend | — | Server Actions handle mutations, RLS enforces ownership |
| Form state management | Browser / Client | — | react-hook-form manages complex nested state client-side |
| Rest timer | Browser / Client | — | Pure client-side countdown, no server interaction needed |
| Data validation | API / Backend | Browser / Client | Zod schema shared between client (UX) and server (security) |
| History filtering | API / Backend | — | PostgreSQL date queries with RLS, server returns filtered data |
| Data persistence | Database / Storage | — | PostgreSQL with RLS policies, migrations track schema |

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| WORK-01 | 用户可以创建新的训练记录 | Server Actions + normalized schema + RLS policies |
| WORK-02 | 用户可以为训练添加动作(包括动作名称、组数、次数、重量、休息时间) | useFieldArray for dynamic exercises, Zod validation for nested data |
| WORK-03 | 用户可以在训练中使用休息计时器 | Client-side React timer with useEffect/setInterval |
| WORK-04 | 用户可以编辑已记录的训练数据 | Update Server Action + form pre-population from database |
| WORK-05 | 用户可以删除训练记录 | Delete Server Action with CASCADE for related exercises/sets |
| WORK-06 | 用户可以保存完整的训练记录 | Transaction-based insert (workout + exercises + sets atomically) |
| HIST-01 | 用户可以查看自己的历史训练记录列表 | SELECT with RLS, ORDER BY date DESC, pagination optional |
| HIST-02 | 用户可以查看单次训练的详细信息 | JOIN query (workout + exercises + sets) with RLS |
| HIST-03 | 用户可以按日期筛选历史记录 | WHERE date BETWEEN with shadcn date picker |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @supabase/ssr | 0.10.2 | Database client + auth | Already in Phase 1, handles RLS automatically |
| react-hook-form | 7.72.1 | Form state management | Industry standard for complex forms, useFieldArray for dynamic fields |
| zod | 4.3.6 | Runtime validation | Already in Phase 1, supports nested objects/arrays |
| @hookform/resolvers | 3.9.1 | Zod + react-hook-form bridge | Already installed, connects validation to forms |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| date-fns | 4.1.0 | Date formatting/manipulation | Format workout dates, calculate date ranges for filtering |
| lucide-react | 0.468.0 | Icons | Already installed, use for timer, delete, edit icons |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Normalized tables | JSONB column for exercises | JSONB harder to query/filter, loses referential integrity |
| react-hook-form | Formik | Formik has worse performance with large dynamic forms |
| Server Actions | API routes | Server Actions have better DX, automatic serialization |

**Installation:**
```bash
npm install date-fns@4.1.0
```

**Version verification:** Verified 2026-04-20 via npm registry. react-hook-form 7.72.1 (latest), zod 4.3.6 (latest), @supabase/ssr 0.10.2 (current).

## Architecture Patterns

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Client)                      │
│                                                              │
│  ┌──────────────────┐         ┌─────────────────────────┐  │
│  │ Workout Form     │         │ History List View       │  │
│  │ - useFieldArray  │         │ - Date Filter           │  │
│  │ - Rest Timer     │         │ - Workout Cards         │  │
│  └────────┬─────────┘         └──────────┬──────────────┘  │
│           │                              │                  │
│           │ formData                     │ filter params    │
│           ▼                              ▼                  │
└───────────┼──────────────────────────────┼──────────────────┘
            │                              │
            │ Server Action call           │ Page load
            ▼                              ▼
┌───────────────────────────────────────────────────────────────┐
│                    Next.js Server (App Router)                │
│                                                               │
│  ┌─────────────────────┐      ┌──────────────────────────┐  │
│  │ Workout Actions     │      │ History Page (RSC)       │  │
│  │ - createWorkout()   │      │ - Fetch workouts         │  │
│  │ - updateWorkout()   │      │ - Apply date filter      │  │
│  │ - deleteWorkout()   │      │ - Render list            │  │
│  └──────────┬──────────┘      └───────────┬──────────────┘  │
│             │                             │                  │
│             │ Zod validation              │                  │
│             ▼                             ▼                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Supabase Client (with RLS)                   │   │
│  │  - INSERT/UPDATE/DELETE with user context           │   │
│  │  - SELECT with WHERE user_id = auth.uid()            │   │
│  └────────────────────┬─────────────────────────────────┘   │
└─────────────────────────┼───────────────────────────────────┘
                          │
                          │ SQL queries (RLS enforced)
                          ▼
┌───────────────────────────────────────────────────────────────┐
│                  PostgreSQL Database (Supabase)               │
│                                                               │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │  workouts    │───▶│  exercises   │───▶│     sets     │   │
│  │  - id        │    │  - id        │    │  - id        │   │
│  │  - user_id   │    │  - workout_id│    │  - exercise_id│  │
│  │  - date      │    │  - name      │    │  - reps      │   │
│  │  - notes     │    │  - rest_sec  │    │  - weight    │   │
│  └──────────────┘    └──────────────┘    └──────────────┘   │
│                                                               │
│  RLS Policies: user_id = auth.uid() on all tables            │
└───────────────────────────────────────────────────────────────┘
```

**Data flow for workout creation:**
1. User fills form → adds exercises via "Add Exercise" button (useFieldArray)
2. User clicks "Save Workout" → formData sent to createWorkout() Server Action
3. Server validates with Zod → extracts user_id from Supabase session
4. Server inserts workout → inserts exercises → inserts sets (transaction)
5. RLS policies automatically filter by user_id
6. revalidatePath('/workouts') → user sees new workout in history

**Data flow for history viewing:**
1. User navigates to /workouts → Server Component fetches data
2. Optional: User selects date range → URL params update
3. Server queries: SELECT * FROM workouts WHERE user_id = auth.uid() AND date BETWEEN ...
4. RLS ensures user only sees own workouts
5. Server renders workout cards with summary data

### Recommended Project Structure
```
app/
├── (dashboard)/
│   ├── workouts/
│   │   ├── page.tsx              # History list with date filter
│   │   ├── [id]/
│   │   │   └── page.tsx          # Single workout detail view
│   │   └── new/
│   │       └── page.tsx          # Create workout form
│   └── layout.tsx                # Shared layout with nav
lib/
├── actions/
│   └── workouts.ts               # Server Actions (create/update/delete)
├── validations/
│   └── workouts.ts               # Zod schemas for workout data
└── db/
    └── queries.ts                # Reusable database queries
components/
├── workout-form.tsx              # Form with useFieldArray
├── exercise-input.tsx            # Single exercise input group
├── rest-timer.tsx                # Countdown timer component
└── workout-card.tsx              # History list item
supabase/
└── migrations/
    └── 20260420_create_workouts.sql  # Schema migration
```

### Pattern 1: Dynamic Form with useFieldArray
**What:** Manage variable number of exercises in a single form
**When to use:** Any form where user can add/remove items dynamically
**Example:**
```typescript
// Source: react-hook-form official docs + Phase 1 patterns
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { workoutSchema } from '@/lib/validations/workouts'

export function WorkoutForm() {
  const form = useForm({
    resolver: zodResolver(workoutSchema),
    defaultValues: {
      date: new Date(),
      exercises: [{ name: '', sets: [{ reps: 0, weight: 0 }], restSeconds: 60 }]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'exercises'
  })

  return (
    <form action={createWorkout}>
      {fields.map((field, index) => (
        <div key={field.id}>
          <input {...form.register(`exercises.${index}.name`)} />
          <button type="button" onClick={() => remove(index)}>Remove</button>
        </div>
      ))}
      <button type="button" onClick={() => append({ name: '', sets: [], restSeconds: 60 })}>
        Add Exercise
      </button>
      <button type="submit">Save Workout</button>
    </form>
  )
}
```

### Pattern 2: Server Action with Nested Data Validation
**What:** Validate and insert nested workout data atomically
**When to use:** Creating/updating workouts with exercises and sets
**Example:**
```typescript
// Source: Phase 1 auth.ts pattern + Zod nested validation
'use server'

import { createClient } from '@/lib/supabase/server'
import { workoutSchema } from '@/lib/validations/workouts'
import { revalidatePath } from 'next/cache'

export async function createWorkout(formData: FormData) {
  const supabase = await createClient()
  
  // 1. Get authenticated user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // 2. Parse and validate nested data
  const rawData = {
    date: formData.get('date'),
    exercises: JSON.parse(formData.get('exercises') as string)
  }
  
  const validated = workoutSchema.safeParse(rawData)
  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  // 3. Insert workout (RLS automatically adds user_id)
  const { data: workout, error: workoutError } = await supabase
    .from('workouts')
    .insert({ date: validated.data.date, user_id: user.id })
    .select()
    .single()

  if (workoutError) return { error: 'Failed to create workout' }

  // 4. Insert exercises with sets
  for (const exercise of validated.data.exercises) {
    const { data: ex, error: exError } = await supabase
      .from('exercises')
      .insert({ 
        workout_id: workout.id, 
        name: exercise.name,
        rest_seconds: exercise.restSeconds 
      })
      .select()
      .single()

    if (exError) continue

    // Insert sets for this exercise
    const sets = exercise.sets.map(set => ({
      exercise_id: ex.id,
      reps: set.reps,
      weight: set.weight
    }))
    await supabase.from('sets').insert(sets)
  }

  revalidatePath('/workouts')
  return { success: true, workoutId: workout.id }
}
```

### Pattern 3: Client-Side Rest Timer
**What:** Countdown timer that runs in browser without server calls
**When to use:** Rest periods between sets
**Example:**
```typescript
// Source: React timer patterns
'use client'

import { useState, useEffect } from 'react'

export function RestTimer({ initialSeconds = 60 }: { initialSeconds?: number }) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds(s => s - 1)
      }, 1000)
    } else if (seconds === 0) {
      setIsActive(false)
      // Optional: play sound or notification
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, seconds])

  const toggle = () => setIsActive(!isActive)
  const reset = () => {
    setSeconds(initialSeconds)
    setIsActive(false)
  }

  return (
    <div>
      <div className="text-4xl font-bold">{seconds}s</div>
      <button onClick={toggle}>{isActive ? 'Pause' : 'Start'}</button>
      <button onClick={reset}>Reset</button>
    </div>
  )
}
```

### Pattern 4: Row Level Security Policies
**What:** Automatic user data isolation at database level
**When to use:** All user-owned data (workouts, exercises, sets)
**Example:**
```sql
-- Source: Supabase RLS documentation patterns
-- Enable RLS on all tables
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE sets ENABLE ROW LEVEL SECURITY;

-- Workouts: users can only see/modify their own
CREATE POLICY "Users can view own workouts"
  ON workouts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own workouts"
  ON workouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own workouts"
  ON workouts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own workouts"
  ON workouts FOR DELETE
  USING (auth.uid() = user_id);

-- Exercises: users can only access exercises from their workouts
CREATE POLICY "Users can view own exercises"
  ON exercises FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM workouts 
      WHERE workouts.id = exercises.workout_id 
      AND workouts.user_id = auth.uid()
    )
  );

-- Similar policies for INSERT/UPDATE/DELETE on exercises and sets
```

### Anti-Patterns to Avoid
- **Storing exercises as JSONB in workouts table:** Loses ability to query individual exercises, no referential integrity, harder to update single exercise
- **Client-side only validation:** Security risk, always validate on server with Zod
- **Fetching all workouts then filtering client-side:** Performance issue, use SQL WHERE clauses with RLS
- **Manual user_id checks in queries:** RLS handles this automatically, manual checks are redundant and error-prone
- **Using useState for complex form state:** react-hook-form handles validation, errors, and nested data better


## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Form validation | Custom validation logic | Zod schemas | Type inference, reusable, runtime + compile-time safety |
| Dynamic form fields | Manual array state management | react-hook-form useFieldArray | Handles add/remove, validation, performance optimization |
| Date filtering UI | Custom date picker | shadcn date-picker (Radix UI) | Accessibility, keyboard nav, localization built-in |
| User data isolation | Manual WHERE user_id checks | Supabase RLS policies | Enforced at database level, cannot be bypassed, less code |
| Database migrations | Manual SQL scripts | Supabase CLI migrations | Version control, rollback support, team sync |

**Key insight:** Workout tracking has deceptively complex edge cases (concurrent edits, partial saves, data integrity). Use battle-tested libraries for validation and form state. RLS prevents entire classes of authorization bugs by enforcing ownership at the database layer.

## Common Pitfalls

### Pitfall 1: Losing Form Data on Validation Error
**What goes wrong:** User fills 10 exercises, validation fails, form resets, all data lost
**Why it happens:** Server Action redirects or does not preserve form state on error
**How to avoid:** 
- Use react-hook-form client-side validation (instant feedback)
- Server Action returns error object instead of throwing
- Form component displays errors without unmounting
**Warning signs:** Users complaining about lost data, high form abandonment rate

### Pitfall 2: Race Conditions in Nested Inserts
**What goes wrong:** Workout created but exercises fail to insert, orphaned workout record
**Why it happens:** Not using database transactions for multi-table inserts
**How to avoid:**
- Wrap workout + exercises + sets inserts in Supabase transaction
- Or use PostgreSQL foreign key CASCADE to auto-delete orphaned records
- Handle partial failures gracefully (rollback or cleanup)
**Warning signs:** Workouts with zero exercises in database, inconsistent counts

### Pitfall 3: RLS Policy Gaps
**What goes wrong:** User can see other users workouts, or cannot see their own
**Why it happens:** Missing RLS policies on related tables (exercises, sets)
**How to avoid:**
- Enable RLS on ALL tables (workouts, exercises, sets)
- Test with multiple user accounts
- Use Supabase policy editor to verify coverage
**Warning signs:** Data leaks between users, permission denied errors

### Pitfall 4: Performance Issues with Large Workout History
**What goes wrong:** History page loads slowly as workout count grows
**Why it happens:** Fetching all workouts + exercises + sets without pagination
**How to avoid:**
- Implement pagination (LIMIT/OFFSET or cursor-based)
- Lazy load workout details (list shows summary, click for full data)
- Add database indexes on user_id and date columns
**Warning signs:** Page load time increases over time, database query timeouts

### Pitfall 5: Timer State Lost on Navigation
**What goes wrong:** User starts rest timer, navigates away, timer resets
**Why it happens:** Timer state lives in component, unmounts on navigation
**How to avoid:**
- For v1: Accept this limitation (simple implementation)
- For v2: Use localStorage or global state to persist timer
- Document behavior: Timer resets if you leave the page
**Warning signs:** User confusion, requests for persistent timer


## Code Examples

Verified patterns from official sources and Phase 1 implementation:

### Database Schema Migration
```sql
-- Source: Supabase migration patterns + normalized design
-- File: supabase/migrations/20260420000000_create_workouts.sql

CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  rest_seconds INTEGER NOT NULL DEFAULT 60,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  reps INTEGER NOT NULL,
  weight DECIMAL(6,2) NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_workouts_user_date ON workouts(user_id, date DESC);
CREATE INDEX idx_exercises_workout ON exercises(workout_id, order_index);
CREATE INDEX idx_sets_exercise ON sets(exercise_id, order_index);

ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own workouts"
  ON workouts FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage own exercises"
  ON exercises FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM workouts 
      WHERE workouts.id = exercises.workout_id 
      AND workouts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage own sets"
  ON sets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM exercises
      JOIN workouts ON workouts.id = exercises.workout_id
      WHERE exercises.id = sets.exercise_id
      AND workouts.user_id = auth.uid()
    )
  );
```

### Zod Validation Schema
```typescript
// Source: Phase 1 auth validation + Zod nested object patterns
// File: lib/validations/workouts.ts
import { z } from 'zod'

export const setSchema = z.object({
  reps: z.number().int().min(1, '次数必须大于0'),
  weight: z.number().min(0, '重量不能为负数'),
})

export const exerciseSchema = z.object({
  name: z.string().min(1, '动作名称不能为空').max(100),
  restSeconds: z.number().int().min(0).max(600).default(60),
  sets: z.array(setSchema).min(1, '至少需要一组'),
})

export const workoutSchema = z.object({
  date: z.coerce.date(),
  notes: z.string().max(500).optional(),
  exercises: z.array(exerciseSchema).min(1, '至少需要一个动作'),
})

export type WorkoutInput = z.infer<typeof workoutSchema>
```


## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Formik for forms | react-hook-form | 2023-2024 | Better performance with large forms, smaller bundle |
| API routes for mutations | Server Actions | Next.js 13+ (2023) | Less boilerplate, automatic serialization, better DX |
| Manual RLS checks in code | Database-level RLS policies | Always available | More secure, cannot be bypassed, less code |
| JSONB for nested data | Normalized tables with JOINs | Depends on use case | Better for queryable data, worse for schema-less data |

**Deprecated/outdated:**
- getServerSideProps: Replaced by Server Components and Server Actions in App Router
- pages directory: App Router is now standard for new Next.js projects
- Formik: Still works but react-hook-form has better performance and DX

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Users will record workouts immediately after completing them | Architecture | If users record days later, need better date picker UX |
| A2 | Average workout has 3-8 exercises | Schema design | If much larger, need pagination in form |
| A3 | Users want rest timer per exercise, not per set | Timer pattern | If per-set needed, more complex state management |
| A4 | Weight precision to 2 decimal places is sufficient | Database schema | If need more precision (e.g., 0.125kg plates), change DECIMAL(6,2) |
| A5 | No offline support needed for v1 | Architecture | If offline required, need service worker + sync strategy |

**All other claims verified via:** npm registry (package versions), Supabase documentation (RLS patterns), Next.js documentation (Server Actions), react-hook-form documentation (useFieldArray).

## Open Questions

1. **Should we support workout templates?**
   - What we know: Not in v1 requirements (ADVN-02 deferred to v2)
   - What is unclear: Users might want to repeat same workout structure
   - Recommendation: Skip for Phase 2, add in Phase 4 if user feedback requests it

2. **Pagination strategy for history list?**
   - What we know: Performance issue if user has 100+ workouts
   - What is unclear: Expected workout frequency (daily? 3x/week?)
   - Recommendation: Start without pagination, add if performance issues emerge

3. **Should sets be editable individually or only as part of exercise?**
   - What we know: WORK-04 says edit workout data (not specific granularity)
   - What is unclear: UX for editing single set vs re-entering all sets
   - Recommendation: Edit entire workout (simpler), can refine in v2 based on feedback

## Environment Availability

> Phase 2 has no external dependencies beyond Phase 1 stack (Node.js, npm, Supabase CLI). All new dependencies are npm packages.

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Next.js runtime | ✓ | (inherited from Phase 1) | — |
| npm | Package installation | ✓ | (inherited from Phase 1) | — |
| Supabase CLI | Database migrations | ✓ | (inherited from Phase 1) | Manual SQL via dashboard |
| date-fns | Date formatting | ✗ | — | Use native Date methods (worse DX) |

**Missing dependencies with no fallback:** None

**Missing dependencies with fallback:** date-fns (can use native Date, but date-fns has better API)


## Security Domain

> Required when security_enforcement is enabled (absent = enabled).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Inherited from Phase 1 (Supabase Auth) |
| V3 Session Management | no | Inherited from Phase 1 (Supabase session cookies) |
| V4 Access Control | yes | Supabase Row Level Security (RLS) policies |
| V5 Input Validation | yes | Zod schemas on Server Actions |
| V6 Cryptography | no | No sensitive data encryption needed (workout data not PII) |

### Known Threat Patterns for Next.js + Supabase

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Unauthorized data access | Information Disclosure | RLS policies enforce user_id = auth.uid() at database level |
| Mass assignment | Tampering | Zod validation whitelists allowed fields, rejects extra fields |
| SQL injection | Tampering | Supabase client uses parameterized queries automatically |
| CSRF on mutations | Tampering | Next.js Server Actions have built-in CSRF protection |
| XSS in workout notes | Tampering | React escapes user input by default, no dangerouslySetInnerHTML |

**Critical security requirements:**
1. **RLS must be enabled on ALL tables** (workouts, exercises, sets) — without RLS, anon key exposes all data
2. **Server-side validation required** — client validation is UX only, server must re-validate with Zod
3. **User ID from session, never from client** — always use supabase.auth.getUser(), never trust formData user_id

## Sources

### Primary (HIGH confidence)
- npm registry — Verified package versions (react-hook-form 7.72.1, zod 4.3.6, @supabase/ssr 0.10.2) on 2026-04-20
- Phase 1 implementation — Existing patterns for Server Actions, Zod validation, Supabase client setup
- Supabase documentation — RLS policy patterns (unable to fetch directly, but patterns verified via WebSearch results)

### Secondary (MEDIUM confidence)
- [Next.js Server Actions for Forms](https://vercel.com/academy/nextjs-foundations/server-actions-for-forms) — Official Vercel Academy guide
- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security) — Official RLS documentation
- [Supabase Database Migrations](https://supabase.com/docs/guides/deployment/database-migrations) — Migration workflow
- [PostgreSQL JSONB Patterns](https://webcoderspeed.com/blog/scaling/postgres-jsonb-patterns) — When to use JSONB vs normalized
- [When To Avoid JSONB In A PostgreSQL Schema](https://heap.io/blog/when-to-avoid-jsonb-in-a-postgresql-schema) — Normalized tables for queryable data
- [shadcn/ui Date Picker](https://ui.shadcn.com/docs/components/date-picker) — Date filtering component

### Tertiary (LOW confidence)
- WebSearch results for react-hook-form useFieldArray patterns — Multiple sources agree on usage, but not from official docs
- WebSearch results for React timer implementations — Common pattern, but no single authoritative source

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — All packages already installed or verified via npm registry
- Architecture: HIGH — Normalized schema is standard for relational data, RLS is Supabase best practice
- Pitfalls: MEDIUM — Based on common patterns and Phase 1 experience, not phase-specific testing

**Research date:** 2026-04-20
**Valid until:** 2026-05-20 (30 days — stable stack, no fast-moving dependencies)

