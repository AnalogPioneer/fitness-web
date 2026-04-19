---
status: awaiting_human_verify
trigger: "Debug a 404 error occurring when clicking workout cards to view details."
created: 2026-04-20T00:00:00Z
updated: 2026-04-20T00:15:00Z
symptoms_prefilled: true
---

## Current Focus

reasoning_checkpoint:
  hypothesis: "Next.js 15+ changed params from synchronous object to async Promise. Code accesses params.id without await, passing Promise object to getWorkout instead of string UUID."
  confirming_evidence:
    - "Next.js version is 16.2.4 (confirmed in package.json)"
    - "Line 13 of [id]/page.tsx: `const result = await getWorkout(params.id)` - params not awaited"
    - "getWorkout expects string workoutId but receives Promise object, Supabase query fails, returns error, triggers notFound()"
  falsification_test: "If hypothesis wrong, awaiting params would not fix the issue - 404 would persist"
  fix_rationale: "Awaiting params before accessing .id ensures getWorkout receives actual string UUID instead of Promise object, allowing Supabase query to execute correctly"
  blind_spots: "Have not verified actual runtime behavior or checked if there are other pages with same issue"

next_action: Apply minimal fix to [id]/page.tsx - await params before accessing id

## Symptoms

expected: Clicking workout card navigates to workout detail page showing workout history
actual: 404 error when clicking workout card
errors: 404 Not Found
reproduction: 1. Navigate to /workouts, 2. Click any workout card
started: Phase 2 UAT testing - test 3/5

## Eliminated

## Evidence

- timestamp: 2026-04-20T00:05:00Z
  checked: Route structure and file locations
  found: app/(dashboard)/workouts/[id]/page.tsx exists, WorkoutCard generates correct href `/workouts/${workout.id}`
  implication: Route file exists, URL generation is correct

- timestamp: 2026-04-20T00:06:00Z
  checked: Next.js version in package.json
  found: next@16.2.4 (Next.js 16)
  implication: Next.js 15+ changed params to be async Promise

- timestamp: 2026-04-20T00:07:00Z
  checked: app/(dashboard)/workouts/[id]/page.tsx line 12-13
  found: `export default async function WorkoutPage({ params }: WorkoutPageProps) { const result = await getWorkout(params.id) }`
  implication: params.id accessed directly without await - this is the bug in Next.js 15+

- timestamp: 2026-04-20T00:12:00Z
  checked: Codebase for other files with params usage
  found: Only app/(dashboard)/workouts/[id]/page.tsx uses dynamic params
  implication: No other files need the same fix

## Resolution

root_cause: Next.js 15+ changed params from synchronous object to async Promise. The page component accesses `params.id` directly without awaiting, causing params to be a Promise object instead of the expected string. When getWorkout receives a Promise object instead of a UUID string, Supabase query fails and returns error, triggering notFound() which shows 404.
fix: Await params before accessing properties - changed `const result = await getWorkout(params.id)` to `const { id } = await params; const result = await getWorkout(id)` in app/(dashboard)/workouts/[id]/page.tsx
verification: Fix applied. Changed line 13-14 to destructure id from awaited params. This ensures getWorkout receives the actual string UUID instead of a Promise object.
files_changed: [app/(dashboard)/workouts/[id]/page.tsx]
