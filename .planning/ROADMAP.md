# Roadmap: 健身训练追踪系统

**Created:** 2026-04-19
**Granularity:** coarse

## Completed Milestones

### v1.0 MVP (2026-04-20) ✅

**Total Phases:** 3 (15 plans)
**Requirements Delivered:** 14/18 (78%)

<details>
<summary>Phase 1: 基础设施与认证 (5 plans) ✅</summary>

**Goal**: 用户可以安全地创建账号并访问系统
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04

Plans:
- [x] 01-01-PLAN.md — 初始化 Next.js 15 项目和 Supabase 基础设施
- [x] 01-02-PLAN.md — 创建 Supabase 客户端工具和 Middleware 会话管理
- [x] 01-03-PLAN.md — 创建认证表单验证和 Server Actions
- [x] 01-04-PLAN.md — 创建登录和注册页面 UI
- [x] 01-05-PLAN.md — 实现路由保护和用户导航
</details>

<details>
<summary>Phase 2: 核心训练功能 (6 plans) ✅</summary>

**Goal**: 用户可以快速记录训练并查看历史数据
**Requirements**: WORK-01, WORK-02, WORK-03, WORK-05, WORK-06, HIST-01, HIST-02

Plans:
- [x] 02-01-PLAN.md — 创建数据库 schema 和 RLS 策略
- [x] 02-02-PLAN.md — 创建训练数据验证 schema 和类型定义
- [x] 02-03-PLAN.md — 创建训练 CRUD Server Actions
- [x] 02-04-PLAN.md — 创建训练记录表单(动态动作和组数)
- [x] 02-05-PLAN.md — 创建休息计时器组件
- [x] 02-06-PLAN.md — 创建训练历史列表和详情页面
</details>

<details>
<summary>Phase 3: 团队协作 (4 plans) ✅</summary>

**Goal**: 团队成员可以互相查看训练记录实现互相监督
**Requirements**: TEAM-01, TEAM-02, TEAM-03, TEAM-04, TEAM-05

Plans:
- [x] 03-01-PLAN.md — 创建 teams 和 team_members 表,配置 RLS 策略和自动创建小组触发器
- [x] 03-02-PLAN.md — 创建团队管理 Server Actions (查询小组、重置邀请码、加入小组、查询成员)
- [x] 03-03-PLAN.md — 扩展 workouts RLS 策略和 Server Actions 支持小组可见性
- [x] 03-04-PLAN.md — 创建团队管理 UI 和成员筛选器
</details>

**Archive:** `.planning/milestones/v1.0-ROADMAP.md`

---
*Last updated: 2026-04-20 after v1.0 completion*
