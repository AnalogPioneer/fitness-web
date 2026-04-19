# 健身训练追踪系统

## What This Is

一个为小团队设计的健身训练追踪网页应用。用户可以详细记录每次训练的动作、组数、次数、重量和休息时间，团队成员之间可以互相查看训练记录，实现互相监督和激励。

## Core Value

用户能够快速、准确地记录每次训练的详细数据，并随时查看自己和队友的训练历史。

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] 用户可以创建账号并登录系统
- [ ] 用户可以记录训练动作（包括动作名称、组数、次数、重量、休息时间）
- [ ] 用户可以查看自己的历史训练记录
- [ ] 用户可以创建或加入训练小组
- [ ] 团队成员可以查看彼此的训练记录
- [ ] 系统提供常见健身动作库供用户选择

### Out of Scope

- 社交功能（评论、点赞）— v1 专注于记录和查看功能
- 排行榜和竞争机制 — 后续版本考虑
- 训练计划制定功能 — v1 只做记录，不做计划
- 移动端 App — 先做网页版验证需求

## Context

这是一个从零开始的新项目，目标用户是小型健身团队（3-10人）。用户希望有一个简单易用的工具来记录训练数据，并能看到队友的训练情况，形成互相监督的氛围。

## Constraints

- **技术栈**: 现代 Web 技术栈 — 待研究确定
- **时间**: 希望快速验证核心功能
- **用户规模**: 初期支持小团队使用（10人以内）

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 详细记录模式 | 用户需要追踪重量和休息时间来评估训练效果 | — Pending |
| 团队互相查看 | 互相监督是核心价值之一 | — Pending |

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
*Last updated: 2026-04-19 after initialization*
