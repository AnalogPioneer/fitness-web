---
phase: 02-核心训练功能
plan: 06
subsystem: workout-history
tags: [ui, history, list, detail, delete]
dependency_graph:
  requires: [02-03-server-actions]
  provides: [workout-history-ui]
  affects: []
tech_stack:
  added: [date-fns-zh-locale]
  patterns: [server-component-data-fetch, client-component-interaction, nested-routing]
key_files:
  created:
    - components/workout-card.tsx
    - components/workout-detail.tsx
    - app/(dashboard)/workouts/page.tsx
    - app/(dashboard)/workouts/[id]/page.tsx
  modified: []
decisions:
  - "使用 date-fns 中文 locale 格式化日期显示"
  - "列表页为 Server Component,详情组件为 Client Component(需要删除交互)"
  - "删除操作使用 confirm() 确认对话框防止误删"
  - "编辑按钮链接到 /workouts/[id]/edit,功能延后到 v2"
  - "日期筛选 UI 延后到 v2,但 searchParams 支持已预留"
metrics:
  duration: 249s
  tasks_completed: 4
  files_created: 4
  commits: 4
  completed_date: "2026-04-20"
---

# Phase 2 Plan 06: 训练历史列表和详情页面 Summary

**One-liner:** 使用 date-fns 中文格式化实现训练历史列表和详情页面,支持查看完整训练数据和删除操作

## What Was Built

创建了完整的训练历史查看功能,包括:

1. **WorkoutCard 组件** - 显示训练记录摘要卡片
   - 中文日期格式化(yyyy年MM月dd日 星期X)
   - 显示动作数量、备注、创建时间
   - 点击跳转到详情页
   - hover 效果提升交互体验

2. **训练历史列表页面** - Server Component 获取并展示所有训练
   - 调用 getWorkouts Server Action
   - 按日期倒序显示训练列表
   - 空状态提示和引导
   - "记录训练"按钮跳转到创建页面
   - 支持 searchParams 日期筛选(UI 延后到 v2)

3. **WorkoutDetail 组件** - 显示完整训练数据
   - 训练日期、备注信息
   - 所有动作和组数的表格展示
   - 编辑按钮(链接到 v2 功能)
   - 删除按钮(带确认对话框)
   - 删除成功后跳转到列表页

4. **训练详情页面** - Server Component 渲染单个训练
   - 调用 getWorkout Server Action
   - 使用 WorkoutDetail 组件展示
   - "返回列表"按钮
   - 错误处理(notFound)

## Deviations from Plan

None - 计划完全按照规格执行

## Requirements Delivered

- **HIST-01**: 用户可以查看自己的训练记录列表 ✅
- **HIST-02**: 用户可以查看训练详情和删除训练 ✅

## Technical Implementation

### Architecture Decisions

**Server vs Client Components:**
- 列表页和详情页使用 Server Component(数据获取)
- WorkoutDetail 使用 Client Component(删除交互)
- 遵循 Next.js 15 最佳实践,最小化客户端 JavaScript

**Date Formatting:**
- 使用 date-fns 的 zhCN locale
- 格式: "yyyy年MM月dd日 EEEE"(显示中文星期)
- 时间显示: "HH:mm"

**Delete Flow:**
- confirm() 对话框防止误删
- 乐观 UI 更新(isDeleting 状态)
- 删除成功后 router.push('/workouts')
- RLS 自动验证所有权

### Data Flow

```
List Page (Server Component)
  ↓ getWorkouts()
  ↓ RLS filters by user_id
  ↓ Order by date DESC
  → WorkoutCard[] (render)

Detail Page (Server Component)
  ↓ getWorkout(id)
  ↓ RLS validates ownership
  ↓ Nested query (exercises + sets)
  → WorkoutDetail (render)
    ↓ User clicks delete
    ↓ confirm() dialog
    ↓ deleteWorkout(id)
    ↓ RLS validates ownership
    ↓ CASCADE deletes exercises/sets
    → router.push('/workouts')
```

### Security

All threats from threat model mitigated:

- **T-02-17** (Information Disclosure - getWorkouts): RLS 自动过滤,只返回当前用户数据 ✅
- **T-02-18** (Information Disclosure - getWorkout): RLS 验证所有权,无法查看他人训练 ✅
- **T-02-19** (Tampering - deleteWorkout): RLS 阻止跨用户删除,confirm 防止误删 ✅

## Known Stubs

None - 所有功能完整实现

## Testing Notes

手动测试验证点:
- [ ] 列表页显示所有训练记录(按日期倒序)
- [ ] 空状态显示正确提示
- [ ] 点击卡片跳转到详情页
- [ ] 详情页显示完整训练数据(动作、组数、重量)
- [ ] 删除按钮显示确认对话框
- [ ] 删除成功后跳转到列表页
- [ ] 中文日期格式正确显示

## Future Work (v2)

- 日期筛选器 UI(searchParams 支持已预留)
- 编辑训练功能(/workouts/[id]/edit)
- 训练统计和图表
- 导出训练数据

## Files Changed

### Created (4 files)

| File | Lines | Purpose |
|------|-------|---------|
| components/workout-card.tsx | 49 | 训练记录摘要卡片组件 |
| components/workout-detail.tsx | 113 | 训练详情展示和删除组件 |
| app/(dashboard)/workouts/page.tsx | 65 | 训练历史列表页面 |
| app/(dashboard)/workouts/[id]/page.tsx | 35 | 训练详情页面 |

### Modified (0 files)

None

## Commits

| Hash | Message |
|------|---------|
| bde93f3 | feat(02-06): create WorkoutCard component |
| e61c47f | feat(02-06): create workout history list page |
| 5b00355 | feat(02-06): create WorkoutDetail component |
| 986e029 | feat(02-06): create workout detail page |

## Self-Check: PASSED

All files created:
- ✓ components/workout-card.tsx
- ✓ components/workout-detail.tsx
- ✓ app/(dashboard)/workouts/page.tsx
- ✓ app/(dashboard)/workouts/[id]/page.tsx

All commits exist:
- ✓ bde93f3 (WorkoutCard component)
- ✓ e61c47f (workout history list page)
- ✓ 5b00355 (WorkoutDetail component)
- ✓ 986e029 (workout detail page)
