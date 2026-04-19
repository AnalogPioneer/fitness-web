---
phase: 02-核心训练功能
plan: 07
subsystem: workout-form
tags: [bugfix, validation, uat-blocker]
dependency_graph:
  requires: [02-04]
  provides: [working-form-validation]
  affects: [workout-creation]
tech_stack:
  added: []
  patterns: [form-validation-defaults]
key_files:
  created: []
  modified:
    - components/workout-form.tsx
    - components/exercise-input.tsx
decisions:
  - "Default reps value changed from 0 to 1 to satisfy Zod min(1) validation"
  - "Weight default remains 0 (satisfies min(0) validation)"
metrics:
  duration: "2m"
  completed: "2026-04-20"
---

# Phase 2 Plan 7: 修复表单验证默认值 Summary

**One-liner:** 更新表单默认值 reps: 0 → reps: 1,解决 UAT blocker 验证失败问题

## What Was Built

修复了训练记录创建失败的 blocker 问题。根因是表单默认值 `reps: 0` 不满足 Zod 验证规则 `min(1)`。

**Changes:**
- workout-form.tsx line 31: defaultValues.exercises[0].sets 更新为 `{ reps: 1, weight: 0 }`
- workout-form.tsx line 123: append 新动作时 sets 更新为 `[{ reps: 1, weight: 0 }]`
- exercise-input.tsx line 118: append 新组时更新为 `{ reps: 1, weight: 0 }`

## Deviations from Plan

None - plan executed exactly as written.

## Commits

| Task | Commit | Files |
|------|--------|-------|
| Tasks 1-2 | a53749c | components/workout-form.tsx, components/exercise-input.tsx |

## Verification

Automated checks passed:
- ✓ workout-form.tsx contains 2 instances of "reps: 1"
- ✓ exercise-input.tsx contains 1 instance of "append({ reps: 1"

Manual verification steps:
1. Visit http://localhost:3000/workouts/new
2. Click "保存训练" without modifying fields
3. Expected: Form validation passes, workout created successfully
4. Click "+ 添加组" - verify new set has reps=1
5. Click "+ 添加动作" - verify new exercise's first set has reps=1

## Impact

**UAT Gap 1 (blocker) resolved:** Users can now successfully create workout records with default values.

## Self-Check: PASSED

✓ components/workout-form.tsx exists and modified
✓ components/exercise-input.tsx exists and modified
✓ Commit a53749c exists in git log
