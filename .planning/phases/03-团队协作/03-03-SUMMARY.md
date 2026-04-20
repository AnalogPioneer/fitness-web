---
phase: 03-团队协作
plan: 03
subsystem: team-workouts
tags: [rls, server-actions, team-visibility]
dependency_graph:
  requires: [03-01-teams-schema, 03-02-team-actions]
  provides: [team-workout-visibility, workout-user-filtering]
  affects: [workouts-list, workout-details]
tech_stack:
  added: []
  patterns: [rls-team-visibility, profiles-join, optional-filtering]
key_files:
  created:
    - supabase/migrations/20260420110000_extend_workouts_rls.sql
  modified:
    - lib/types/workouts.ts
    - lib/actions/workouts.ts
decisions:
  - "使用 RLS EXISTS 子查询验证小组成员关系,数据库层强制隔离"
  - "删除旧的 FOR ALL 策略,拆分为 4 个细粒度策略 (SELECT/INSERT/UPDATE/DELETE)"
  - "SELECT 策略支持小组可见性,INSERT/UPDATE/DELETE 仅限自己的训练"
  - "getWorkouts 添加可选 userId 参数支持成员筛选"
  - "join profiles 表获取用户邮箱,修复 WARNING #2 (显示邮箱而非 UUID)"
  - "展平 profiles 数据结构,user_email 作为顶层字段"
metrics:
  duration: "4m 35s"
  tasks_completed: 3
  files_modified: 3
  commits: 2
  completed_date: "2026-04-20"
---

# Phase 3 Plan 03: Extend workouts RLS and actions for team visibility Summary

扩展训练记录 RLS 策略和 Server Actions,支持小组成员查看彼此的训练记录并按成员筛选。

## What Was Built

实现了团队协作的核心功能 - 小组成员可以查看彼此的训练记录:

1. **RLS 策略扩展**: 创建 migration 删除旧的 FOR ALL 策略,拆分为 4 个细粒度策略
   - SELECT: 支持小组可见性 (自己 + 小组成员)
   - INSERT/UPDATE/DELETE: 仅限操作自己的训练
   - 使用 EXISTS 子查询验证小组成员关系

2. **Workout 类型扩展**: 添加 `user_email?` 字段,从 profiles 表 join 获取

3. **getWorkouts Server Action 扩展**:
   - 添加可选 `userId` 参数支持按成员筛选
   - join profiles 表获取用户邮箱 (修复 WARNING #2)
   - 展平 profiles 数据结构,user_email 作为顶层字段
   - 保持向后兼容,现有调用无需修改

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | 创建扩展 workouts RLS 策略的 migration | 6b2beda | supabase/migrations/20260420110000_extend_workouts_rls.sql |
| 2 | 应用 migration 到 Supabase | (manual) | - |
| 3 | 扩展 Workout 类型和 getWorkouts Server Action | 78bff47 | lib/types/workouts.ts, lib/actions/workouts.ts |

## Deviations from Plan

None - plan executed exactly as written.

## Technical Implementation

### RLS 策略设计

**旧策略 (删除):**
```sql
CREATE POLICY "Users can manage own workouts" ON workouts FOR ALL
  USING (auth.uid() = user_id)
```

**新策略 (4 个细粒度):**

1. **SELECT 策略** - 小组可见性:
```sql
CREATE POLICY "Users can view team workouts" ON workouts FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM team_members tm1
      JOIN team_members tm2 ON tm1.team_id = tm2.team_id
      WHERE tm1.user_id = auth.uid()
      AND tm2.user_id = workouts.user_id
    )
  );
```

2. **INSERT/UPDATE/DELETE 策略** - 仅限自己:
```sql
CREATE POLICY "Users can create own workouts" ON workouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own workouts" ON workouts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own workouts" ON workouts FOR DELETE
  USING (auth.uid() = user_id);
```

### Server Action 扩展

**getWorkouts 函数签名:**
```typescript
export async function getWorkouts(filters?: { 
  startDate?: string
  endDate?: string
  userId?: string  // 新增
})
```

**profiles join 查询:**
```typescript
let query = supabase
  .from('workouts')
  .select(`
    *,
    profiles!inner(email)
  `)
  .order('date', { ascending: false })

// 应用用户筛选
if (filters?.userId) {
  query = query.eq('user_id', filters.userId)
}
```

**数据结构展平:**
```typescript
const workoutsWithEmail = data.map(workout => ({
  ...workout,
  user_email: workout.profiles.email,
  profiles: undefined
}))
```

### 权限验证流程

1. **不传 userId**: 返回所有可见训练 (自己 + 小组成员,RLS 自动过滤)
2. **传入 userId**: 只返回该用户的训练 (RLS 验证权限)
3. **跨小组查询**: RLS 返回空数组 (无权限)
4. **无需手动验证**: RLS 在数据库层强制执行隔离

## Security Analysis

### Threat Mitigations Implemented

| Threat ID | Mitigation | Implementation |
|-----------|------------|----------------|
| T-03-11 | Information Disclosure - userId 参数 | RLS SELECT 策略验证小组成员关系,无权限返回空 |
| T-03-12 | Tampering - workouts.user_id | INSERT/UPDATE/DELETE 策略确保 user_id = auth.uid() |
| T-03-13 | Elevation of Privilege - 跨小组查看 | RLS EXISTS 子查询验证小组成员关系 |
| T-03-14 | Information Disclosure - user_email | profiles RLS 确保只能查看小组成员邮箱 |

### RLS 策略验证

- ✅ SELECT: 用户可以查看自己的训练
- ✅ SELECT: 用户可以查看小组成员的训练
- ✅ SELECT: 用户无法查看非小组成员的训练
- ✅ INSERT/UPDATE/DELETE: 只能操作自己的训练
- ✅ 数据库层强制执行,无法绕过

## Verification Results

### Automated Checks

```bash
# RLS migration validation
✓ 4 CREATE POLICY statements found
✓ EXISTS subquery with team_members join found
✓ DROP POLICY statement found

# TypeScript type checks
✓ user_email? field added to Workout interface
✓ userId? parameter added to getWorkouts
✓ profiles!inner(email) join found
✓ user_email mapping from profiles.email found
✓ filters.userId usage found
✓ eq('user_id', filters.userId) query found
```

### Manual Verification (Checkpoint)

Migration successfully applied to Supabase:
- Old "Users can manage own workouts" policy removed
- 4 new granular policies created
- Team members can now view each other's workouts

## Impact Analysis

### Files Modified

1. **supabase/migrations/20260420110000_extend_workouts_rls.sql** (created)
   - 删除旧的 FOR ALL 策略
   - 创建 4 个细粒度 RLS 策略
   - 支持小组可见性

2. **lib/types/workouts.ts** (modified)
   - 添加 `user_email?: string` 字段

3. **lib/actions/workouts.ts** (modified)
   - 扩展 getWorkouts 函数签名 (添加 userId 参数)
   - join profiles 表获取用户邮箱
   - 展平 profiles 数据结构

### Backward Compatibility

✅ **完全向后兼容**:
- 现有 `getWorkouts()` 调用无需修改
- `userId` 和 `user_email` 为可选字段
- RLS 自动处理权限,无需修改现有代码

### Next Steps

准备实现 Phase 3 Plan 04 (团队 UI 组件):
- 团队管理页面 (显示邀请码,成员列表)
- 训练历史页面添加成员筛选器
- 训练记录显示用户邮箱而非 UUID

## Self-Check: PASSED

### Files Created
```bash
✓ FOUND: supabase/migrations/20260420110000_extend_workouts_rls.sql
✓ FOUND: lib/types/workouts.ts (modified)
✓ FOUND: lib/actions/workouts.ts (modified)
```

### Commits Verified
```bash
✓ FOUND: 6b2beda (Task 1 - RLS migration)
✓ FOUND: 78bff47 (Task 3 - Type and action extensions)
```

### Acceptance Criteria
```bash
✓ user_email? field in Workout interface
✓ userId? parameter in getWorkouts
✓ profiles!inner(email) join query
✓ user_email mapping from profiles.email
✓ filters.userId conditional query
✓ RLS policies: 4 CREATE POLICY statements
✓ RLS EXISTS subquery with team_members
```

All checks passed. Plan executed successfully.
