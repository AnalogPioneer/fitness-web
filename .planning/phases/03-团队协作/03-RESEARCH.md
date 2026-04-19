# Phase 3: 团队协作 - Research

**Researched:** 2026-04-20
**Domain:** Multi-tenant team collaboration with PostgreSQL RLS
**Confidence:** HIGH

## Summary

Phase 3 implements team collaboration features enabling users to create training groups, invite members via codes, and view each other's workout history. The technical foundation leverages existing Supabase Auth + PostgreSQL RLS infrastructure from Phase 1-2, extending RLS policies to support team-based data access patterns.

**Primary recommendation:** Use native PostgreSQL RLS with EXISTS subqueries for team membership validation, Node.js crypto.randomBytes for invite code generation, and extend existing Server Actions pattern for team operations. All team data access flows through RLS policies—no application-layer permission checks needed.

**Key architectural insight:** This phase extends data visibility (single-user → team-scoped) without changing the data model or UI patterns established in Phase 2. The workouts table remains unchanged; only RLS policies and query filters are modified.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 创建训练小组 (Create team) | API / Backend | — | Team creation, invite code generation, database writes |
| 通过邀请码加入小组 (Join via invite) | API / Backend | — | Invite code validation, team membership updates, transaction safety |
| 查看小组成员列表 (View members) | API / Backend | Frontend Server (SSR) | RLS-filtered queries, member data fetching |
| 查看小组成员训练记录 (View team workouts) | API / Backend | Frontend Server (SSR) | RLS policies enforce team-based access, data fetching |
| 成员筛选器 UI (Member filter) | Browser / Client | — | Interactive dropdown, URL state management |

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**小组模型**
- 单小组模式: 每个用户当前只能属于一个小组
- 数据库设计支持多小组 (team_members 表支持多对多关系)
- UI 简化为单小组体验,未来可扩展为多小组
- 用户注册后自动创建个人小组

**小组创建与加入**
- 邀请码机制: 6位字母数字混合码 (如 ABC123)
- 可重置邀请码: 平衡安全性和便利性
- 加入后立即看到所有历史记录: 完全透明符合互相监督的核心价值

**小组命名**
- Phase 3 暂不支持小组名称
- 只有邀请码,最简化实现
