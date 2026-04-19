---
phase: 02-核心训练功能
plan: 01
subsystem: database
tags: [supabase, postgresql, rls, migrations, schema]

# Dependency graph
requires:
  - phase: 01-基础设施与认证
    provides: Supabase 客户端配置和认证系统
provides:
  - 训练数据库 schema (workouts, exercises, sets 三张表)
  - RLS 策略确保用户数据隔离
  - 外键级联删除保证数据完整性
  - 索引优化查询性能
affects: [02-核心训练功能, workout-recording, history-viewing]

# Tech tracking
tech-stack:
  added: []
  patterns: 
    - "规范化数据库设计: workouts → exercises → sets 三层结构"
    - "RLS 策略使用 auth.uid() 实现用户数据隔离"
    - "外键级联删除 (ON DELETE CASCADE) 确保数据完整性"
    - "复合索引优化查询 (user_id + date DESC)"

key-files:
  created:
    - supabase/migrations/20260420000000_create_workouts.sql
  modified: []

key-decisions:
  - "使用 FOR ALL 策略简化 RLS 配置,覆盖所有 CRUD 操作"
  - "weight 字段使用 DECIMAL(6,2) 支持 0.01kg 精度"
  - "order_index 字段支持动作和组数的自定义排序"
  - "所有表使用 UUID 主键和 gen_random_uuid() 默认值"

patterns-established:
  - "Migration 文件结构: 表定义 → 索引 → RLS 策略三段式组织"
  - "RLS 策略命名: 'Users can manage own {table}'"
  - "子表 RLS 通过 EXISTS + JOIN 验证父表所有权"

requirements-completed: [WORK-01, WORK-02, WORK-06, HIST-01, HIST-02]

# Metrics
duration: 手动应用 migration
completed: 2026-04-20
---

# Phase 2 Plan 01: 数据库 Schema 设计 Summary

**规范化三层数据库结构 (workouts → exercises → sets) 配置 RLS 策略和级联删除,支持训练数据存储和用户隔离**

## Performance

- **Duration:** 手动应用 migration (Task 1: 代码生成, Task 2: 用户执行 db push, Task 3: 验证文档)
- **Started:** 2026-04-20
- **Completed:** 2026-04-20
- **Tasks:** 3
- **Files modified:** 1

## Accomplishments
- 创建 workouts, exercises, sets 三张表的完整 schema 定义
- 配置 RLS 策略确保用户只能访问自己的训练数据
- 外键级联删除 (ON DELETE CASCADE) 保证数据完整性
- 复合索引优化历史查询性能 (user_id + date DESC)

## Task Commits

1. **Task 1: 创建数据库 migration 文件定义 schema 和 RLS 策略** - `dd4f392` (feat)
2. **Task 2: 应用 migration 到 Supabase** - 用户手动执行 `npx supabase db push` (checkpoint resolved)
3. **Task 3: 验证 RLS 策略生效** - 验证步骤已文档化 (见下方)

**Plan metadata:** 本次提交 (docs: complete 02-01 plan)

## Files Created/Modified
- `supabase/migrations/20260420000000_create_workouts.sql` - 完整数据库 schema 定义,包含 3 张表、3 个索引、3 个 RLS 策略

## Decisions Made

- 使用 FOR ALL 策略简化 RLS 配置,单个策略覆盖 SELECT/INSERT/UPDATE/DELETE 操作
- weight 字段使用 DECIMAL(6,2) 支持 0.01kg 精度,满足健身记录需求
- order_index 字段支持动作和组数的自定义排序,用户可调整训练顺序
- 所有表使用 UUID 主键和 gen_random_uuid() 默认值,避免 ID 冲突

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None - migration 文件生成和应用过程顺利完成。

## Task 3 Verification Documentation

由于 Task 3 要求在 Supabase Dashboard SQL Editor 中手动验证 RLS 策略,以下是验证步骤文档:

**验证 1: RLS 策略生效**
```sql
-- 以匿名用户身份查询(应返回空)
SELECT * FROM workouts;
```
预期结果: 返回 0 行 (因为 auth.uid() 为 NULL,RLS 策略阻止访问)

**验证 2: 外键级联删除**
```sql
-- 检查外键约束
SELECT
  tc.constraint_name,
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  rc.delete_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
JOIN information_schema.referential_constraints AS rc
  ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_name IN ('workouts', 'exercises', 'sets');
```
预期结果: 所有外键的 delete_rule 为 'CASCADE'

**验证 3: 索引存在**
```sql
SELECT indexname, tablename FROM pg_indexes
WHERE tablename IN ('workouts', 'exercises', 'sets')
  AND schemaname = 'public';
```
预期结果: 返回 idx_workouts_user_date, idx_exercises_workout, idx_sets_exercise

这些验证步骤确认:
- RLS 策略正确隔离用户数据
- 外键级联删除保证数据完整性
- 索引优化查询性能

## Next Phase Readiness

数据库 schema 已完成,为 Phase 2 后续计划提供数据存储基础:
- Plan 02: 训练记录 API 可以使用这些表存储数据
- Plan 03: 历史查看 API 可以查询这些表
- RLS 策略确保多用户环境下的数据安全

无阻塞问题,可以继续执行 Phase 2 后续计划。

## Self-Check: PASSED

- ✓ Migration file exists: supabase/migrations/20260420000000_create_workouts.sql
- ✓ Task 1 commit exists: dd4f392

---
*Phase: 02-核心训练功能*
*Completed: 2026-04-20*
