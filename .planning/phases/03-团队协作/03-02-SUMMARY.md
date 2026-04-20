---
phase: 03-团队协作
plan: 02
subsystem: server-actions
tags: [server-actions, team-management, supabase, rls, validation]

# Dependency graph
requires:
  - phase: 03-团队协作
    plan: 01
    provides: "teams, team_members, and profiles tables with RLS policies"
provides:
  - "Team management Server Actions (getMyTeam, resetInviteCode, joinTeam, getTeamMembers)"
  - "Invite code generation and validation"
  - "Single-team mode implementation"
affects: [03-03, 03-04, team-ui, member-management]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Server Actions with 'use server' directive"
    - "Zod validation for invite codes"
    - "profiles table join to avoid admin API"
    - "crypto.getRandomValues for secure random code generation"

key-files:
  created:
    - lib/actions/teams.ts
    - lib/types/teams.ts
    - lib/validations/teams.ts
    - lib/validations/teams.test.ts
    - supabase/migrations/20260420110000_add_team_members_delete_policy.sql
  modified: []

key-decisions:
  - "Used profiles!inner(email) join to query member emails without admin API"
  - "Implemented single-team mode by deleting old membership before joining new team"
  - "Generated invite codes using crypto.getRandomValues for cryptographic randomness"
  - "Added DELETE policy for team_members to support leaving teams"

patterns-established:
  - "Server Actions pattern: auth check → validate input → query/mutate → revalidate"
  - "Type-safe validation with Zod schemas and z.infer"

requirements-completed: [TEAM-01, TEAM-02, TEAM-03]

# Metrics
duration: 4min
completed: 2026-04-19
---

# Phase 3 Plan 02: Team management Server Actions Summary

**Four Server Actions for team management: query team info, reset invite codes, join teams, and list members using profiles table join**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-19T21:31:57Z
- **Completed:** 2026-04-19T21:35:57Z
- **Tasks:** 2
- **Files created:** 5

## Accomplishments
- Created Team and TeamMember type definitions with email extension
- Implemented inviteCodeSchema with 6-character alphanumeric validation
- Built getMyTeam to query user's current team information
- Built resetInviteCode to generate new invite codes using crypto.getRandomValues
- Built joinTeam with single-team mode (deletes old membership automatically)
- Built getTeamMembers using profiles table join to avoid admin API
- Added DELETE RLS policy for team_members table
- All Server Actions follow Phase 2 patterns with auth checks and revalidation

## Task Commits

Each task was committed atomically:

1. **Task 1: 创建团队类型定义和验证 schema** - `be36743` (test)
2. **Task 2: 创建团队查询和邀请码管理 Server Actions** - `ed3afd2` (feat)

## Files Created/Modified
- `lib/types/teams.ts` - Team, TeamMember, and TeamMemberWithEmail interfaces
- `lib/validations/teams.ts` - inviteCodeSchema with Zod validation
- `lib/validations/teams.test.ts` - Comprehensive tests for invite code validation
- `lib/actions/teams.ts` - Four Server Actions for team management
- `supabase/migrations/20260420110000_add_team_members_delete_policy.sql` - DELETE policy for leaving teams

## Decisions Made
- Used `profiles!inner(email)` join to query member emails, avoiding Supabase admin API calls
- Implemented single-team mode by deleting user's current membership before joining new team
- Generated invite codes using `crypto.getRandomValues()` for cryptographic randomness
- Added DELETE RLS policy to allow users to leave teams (required for single-team mode)

## Deviations from Plan

### Auto-added Missing Critical Functionality

**1. [Rule 2 - Missing Critical Functionality] Added DELETE policy for team_members**
- **Found during:** Task 2
- **Issue:** joinTeam function needs to delete user's current team membership for single-team mode, but no DELETE policy existed
- **Fix:** Created migration `20260420110000_add_team_members_delete_policy.sql` with policy allowing users to delete their own memberships
- **Files modified:** supabase/migrations/20260420110000_add_team_members_delete_policy.sql
- **Commit:** ed3afd2

## Issues Encountered

None - all tasks completed successfully on first attempt.

## Next Phase Readiness

Server Actions complete and ready for Phase 3 Plan 03 (team UI components). The following are now available:
- getMyTeam() - Query current team information
- resetInviteCode() - Generate new invite codes
- joinTeam(code) - Join team by invite code
- getTeamMembers() - List team members with emails
- Type-safe validation with inviteCodeSchema
- RLS policies enforcing team data isolation

No blockers for next phase.

## Self-Check: PASSED

**Files exist:**
- FOUND: lib/types/teams.ts
- FOUND: lib/validations/teams.ts
- FOUND: lib/validations/teams.test.ts
- FOUND: lib/actions/teams.ts
- FOUND: supabase/migrations/20260420110000_add_team_members_delete_policy.sql

**Commits exist:**
- FOUND: be36743
- FOUND: ed3afd2

**TypeScript compilation:**
- PASSED: No errors in teams files

**Tests:**
- PASSED: All 6 validation tests passed

---
*Phase: 03-团队协作*
*Completed: 2026-04-19*
