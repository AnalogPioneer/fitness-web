# 健身训练追踪系统

## What This Is

一个为小团队设计的健身训练追踪网页应用。用户可以详细记录每次训练的动作、组数、次数、重量和休息时间，团队成员之间可以互相查看训练记录，实现互相监督和激励。

## Core Value

用户能够快速、准确地记录每次训练的详细数据，并随时查看自己和队友的训练历史。

## Requirements

### Validated (v1.0 Complete)

- [x] 用户可以创建账号并登录系统 (AUTH-01 to AUTH-04)
- [x] 用户可以记录训练动作（包括动作名称、组数、次数、重量、休息时间）(WORK-01 to WORK-03, WORK-05, WORK-06)
- [x] 用户可以查看自己的历史训练记录 (HIST-01, HIST-02)
- [x] 用户可以创建或加入训练小组 (TEAM-01, TEAM-02, TEAM-03)
- [x] 团队成员可以查看彼此的训练记录 (TEAM-04, TEAM-05)

### Active (v2.0)

- [ ] 用户可以编辑已记录的训练数据 (WORK-04)
- [ ] 用户可以按日期筛选历史记录 (HIST-03)
- [ ] 系统提供常见健身动作库供用户选择 (EXER-01 to EXER-03)

### Out of Scope

- 社交功能（评论、点赞）— v1 专注于记录和查看功能
- 排行榜和竞争机制 — 后续版本考虑
- 训练计划制定功能 — v1 只做记录，不做计划
- 移动端 App — 先做网页版验证需求

## Context

v1.0 MVP 已完成(2026-04-20)。系统实现了用户认证、训练记录和团队协作三大核心功能。目标用户是小型健身团队（3-10人）。技术栈: Next.js 16.2.4, Supabase, TypeScript, shadcn/ui。14/18 需求已交付,核心价值得到验证。

## Constraints

- **技术栈**: Next.js 16.2.4, Supabase, TypeScript, Tailwind CSS, shadcn/ui
- **时间**: v1.0 MVP 已完成(1天)
- **用户规模**: 支持小团队使用（10人以内）

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 详细记录模式 | 用户需要追踪重量和休息时间来评估训练效果 | ✅ Validated (v1.0) |
| 团队互相查看 | 互相监督是核心价值之一 | ✅ Validated (v1.0) |
| Supabase 认证 + RLS | 快速实现安全的多租户架构 | ✅ Delivered (v1.0) |
| 动态表单设计 | 支持任意数量的动作和组数 | ✅ Delivered (v1.0) |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-20 after v1.0 milestone completion*
