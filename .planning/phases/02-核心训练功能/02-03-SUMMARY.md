---
phase: 02-核心训练功能
plan: 03
subsystem: workout-crud-api
tags: [server-actions, crud, nested-data, rls]
dependency_graph:
  requires: [02-01-database-schema, 02-02-validation-schemas]
  provides: [workout-crud-operations]
  affects: [workout-ui-components]
tech_stack:
  added: []
  patterns: [server-actions, nested-insert, delete-cascade, zod-validation]
key_files:
  created:
    - lib/actions/workouts.ts
    - lib/actions/workouts.test.ts
  modified: []
decisions:
  - "使用删除+重新插入策略更新 exercises,避免复杂的 diff 逻辑"
  - "部分成功策略: exercise 插入失败时跳过,继续插入其他"
  - "依赖数据库 CASCADE 删除关联数据,无需手动删除 exercises 和 sets"
  - "RLS 自动验证所有权,无需手动添加 WHERE user_id 条件"
metrics:
  duration: "5m 41s"
  completed_date: "2026-04-20"
  tasks_completed: 3
  files_created: 2
  commits: 4
---

# Phase 2 Plan 3: 训练 CRUD Server Actions Summary

**One-liner:** 实现完整的训练数据 CRUD Server Actions,支持嵌套数据插入、日期筛选查询和级联删除

## What Was Built

创建了 5 个 Server Actions 提供完整的训练数据操作接口:

1. **createWorkout** - 创建训练记录,支持嵌套插入 exercises 和 sets
2. **getWorkouts** - 获取训练列表,支持日期范围筛选
3. **getWorkout** - 获取单个训练详情,一次查询返回完整嵌套数据
4. **updateWorkout** - 更新训练记录,使用删除+重新插入策略
5. **deleteWorkout** - 删除训练记录,CASCADE 自动删除关联数据

所有函数遵循 Phase 1 Server Action 模式:
- 验证用户登录状态 (supabase.auth.getUser)
- 使用 Zod 验证输入数据
- 依赖 RLS 自动过滤用户数据
- 修改操作后调用 revalidatePath 刷新缓存

## Implementation Highlights

### 嵌套数据插入 (createWorkout)

使用循环插入策略处理三层嵌套数据:

```typescript
// 1. 插入 workout
const { data: workout } = await supabase.from('workouts').insert(...)

// 2. 循环插入 exercises
for (const [exerciseIndex, exercise] of exercises.entries()) {
  const { data: ex } = await supabase.from('exercises').insert({
    workout_id: workout.id,
    order_index: exerciseIndex,
    ...
  })
  
  // 3. 批量插入该 exercise 的所有 sets
  const setsToInsert = exercise.sets.map((set, setIndex) => ({
    exercise_id: ex.id,
    order_index: setIndex,
    ...
  }))
  await supabase.from('sets').insert(setsToInsert)
}
```

使用 order_index 保持用户定义的顺序。

### 嵌套查询 (getWorkout)

使用 Supabase 嵌套 select 语法一次性获取完整数据:

```typescript
const { data } = await supabase
  .from('workouts')
  .select(`
    *,
    exercises (
      *,
      sets (*)
    )
  `)
  .eq('id', workoutId)
  .single()
```

返回类型为 WorkoutWithDetails,包含完整的三层嵌套结构。

### 更新策略 (updateWorkout)

采用简化策略避免复杂的 diff 逻辑:

1. 更新 workout 基本信息 (date, notes, updated_at)
2. 删除所有旧的 exercises (CASCADE 自动删除 sets)
3. 重新插入新的 exercises 和 sets

虽然不是最优性能,但实现简单且可靠,适合 v1。

### 安全性

所有操作依赖 RLS 策略自动验证所有权:
- 无手动 WHERE user_id 检查
- 数据库层强制执行隔离
- 防止跨用户访问和修改

## Deviations from Plan

None - 计划执行完全符合预期。

## Testing

使用 TDD 方法开发 createWorkout:
- RED: 创建 3 个失败测试 (未认证、验证失败、成功创建)
- GREEN: 实现功能,所有测试通过
- REFACTOR: 无需重构,代码已清晰

测试覆盖:
- 用户认证验证
- Zod 输入验证
- 嵌套数据插入
- revalidatePath 调用

## Known Stubs

None - 所有功能完整实现,无占位符代码。

## Threat Flags

None - 所有威胁已按 threat_model 缓解:
- T-02-09: user_id 从会话获取,不从客户端
- T-02-10: Zod 验证所有字段,RLS 验证所有权
- T-02-11: RLS 自动过滤,只返回当前用户数据
- T-02-13: RLS 阻止跨用户删除

## Files Created

### lib/actions/workouts.ts (227 lines)

完整的训练 CRUD Server Actions:
- createWorkout: 嵌套数据插入
- getWorkouts: 列表查询 + 日期筛选
- getWorkout: 嵌套数据查询
- updateWorkout: 删除+重新插入策略
- deleteWorkout: CASCADE 删除

所有函数包含:
- 'use server' 指令
- 用户认证检查
- Zod 验证 (create/update)
- 通用错误消息
- revalidatePath 调用 (修改操作)

### lib/actions/workouts.test.ts (127 lines)

createWorkout 的单元测试:
- Mock Supabase client 和 Next.js cache
- 测试未认证场景
- 测试验证失败场景
- 测试成功创建场景

所有测试通过 (3/3)。

## Self-Check: PASSED

验证所有声明的文件和提交存在:

**Files:**
- [FOUND] lib/actions/workouts.ts (227 lines, 5 exports)
- [FOUND] lib/actions/workouts.test.ts (127 lines, 3 tests)

**Commits:**
- [FOUND] 6ddc544: test(02-03): add failing test for createWorkout
- [FOUND] 024492c: feat(02-03): implement createWorkout Server Action
- [FOUND] 40eb13f: feat(02-03): add getWorkouts and getWorkout query actions
- [FOUND] 7a3336e: feat(02-03): add updateWorkout and deleteWorkout actions

**Key Links (must_haves):**
- [FOUND] workoutSchema.safeParse (lines 29, 155)
- [FOUND] supabase.from('workouts') (lines 36, 92, 124, 162, 219)
- [FOUND] exercises nested select (line 127-130)

**TypeScript Compilation:** PASSED (no errors)

## Next Steps

Phase 2 Plan 03 完成! 下一步:
- Plan 04: 创建训练记录 UI (表单组件)
- Plan 05: 训练历史查看 UI (列表和详情页面)

这些 Server Actions 将被 UI 组件调用,提供完整的训练记录功能。
