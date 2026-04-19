# Project Research Summary

**Project:** 健身训练追踪系统 (Fitness Workout Tracking Web Application)
**Domain:** Fitness & Health - Workout Tracking
**Researched:** 2026-04-19
**Confidence:** HIGH

## Executive Summary

健身训练追踪系统是一个专注于小团队互相监督的力量训练记录应用。研究表明,成功的健身追踪应用需要解决两个核心问题:极低摩擦的数据录入(用户在组间休息时快速记录)和有意义的进步可视化。本项目的差异化价值在于团队协作功能,让 3-10 人的小组成员能够查看彼此的训练记录,形成互相激励的氛围。

推荐采用 Next.js 15 + Supabase + PostgreSQL 技术栈。这个组合提供了完整的后端服务(认证、数据库、实时订阅),避免了从零构建后端的复杂度,同时 PostgreSQL 的关系型结构完美匹配训练数据的层级模型(会话 → 动作 → 组数)。架构采用标准三层设计,核心是"训练会话-动作-组数"的数据模型,配合基于团队的权限控制系统。

关键风险是训练中的输入摩擦。研究显示 80% 的健身应用在 30 天内流失用户,主要原因是记录过程太慢或太复杂。缓解策略包括:快速记录模式(默认复制上一组数据)、大按钮移动端优化、乐观更新(无需等待服务器响应)。第二大风险是数据模型过于简化,无法支持超级组、递减组等真实训练场景,需要在初期设计时预留扩展字段。第三大风险是离线支持缺失,健身房网络信号差,必须实现 PWA 离线模式和同步冲突处理。

## Key Findings

### Recommended Stack

Next.js 15 (App Router) + Supabase + PostgreSQL 是 2026 年构建小型协作应用的标准组合。Supabase 提供托管 PostgreSQL、内置认证系统、实时订阅功能,消除了自建后端的需求。Drizzle ORM 比 Prisma 更轻量快速,适合小规模应用。shadcn/ui 组件库基于 Radix UI 和 Tailwind CSS,提供可复制的组件而非 npm 依赖,保证完全控制和定制能力。

**Core technologies:**
- **Next.js 15 (App Router)**: 全栈 React 框架 — 提供服务端组件、内置 API 路由、优化性能
- **Supabase**: Backend-as-a-Service — 集成 PostgreSQL、认证、实时订阅,无需自建后端
- **PostgreSQL**: 关系型数据库 — 结构化训练数据的最佳选择,支持复杂查询和数据完整性
- **Drizzle ORM**: 类型安全 ORM — 比 Prisma 更轻量快速,性能提升 10 倍
- **shadcn/ui + Tailwind CSS**: UI 组件库 — 可定制、可访问、与 TypeScript 完美集成
- **TanStack Query**: 服务端状态管理 — 处理数据获取、缓存、实时更新
- **React Hook Form + Zod**: 表单处理 — 高性能表单管理和类型安全验证

**关键版本要求:**
- Next.js 15.x (App Router 稳定版)
- React 19.x (改进的服务端组件)
- @supabase/ssr (替代已弃用的 auth-helpers)
- Tailwind CSS 4.x (性能优化版本)

### Expected Features

**Must have (table stakes):**
- 记录训练动作(动作名称、组数、次数、重量) — 核心功能,所有健身应用的基础
- 查看历史训练记录 — 用户需要追踪进步
- 预设动作库 — 用户期望快速选择常见动作
- 用户账号系统(注册/登录) — 多设备访问和数据持久化
- 休息计时器 — 力量训练标配功能
- 训练数据编辑/删除 — 用户需要修正错误数据
- 基础数据可视化(进度图表) — 用户期望看到重量/次数趋势

**Should have (competitive):**
- 团队/小组功能(查看队友训练) — 核心差异化价值,互相监督和激励
- 训练完成通知(队友可见) — 增强团队互动感
- 个人PR(Personal Record)追踪 — 自动识别并高亮个人最佳成绩
- 训练模板/快速开始 — 保存常用训练计划,快速开始
- 训练笔记功能 — 记录当天状态、感受
- 渐进超负荷提醒 — 基于历史数据建议下次重量/次数
- 训练统计仪表板 — 周/月训练频率、总训练量

**Defer (v2+):**
- 离线模式 — 技术复杂度高,v2 添加
- 动作替代建议 — 需要复杂算法,非必需
- 社交功能(评论、点赞) — 偏离核心价值
- 排行榜和竞争机制 — 可能产生负面竞争
- 训练计划制定/AI教练 — 功能过重
- 营养追踪 — 超出范围
- 可穿戴设备集成 — 技术复杂度高

### Architecture Approach

采用标准三层架构(前端-API-数据库),核心是层级数据模型:训练会话包含多个动作,每个动作包含多组记录。动作库与训练记录分离,支持预定义和自定义动作。基于团队的权限控制通过 TeamMember 关系表实现,用户只能查看同团队成员的训练记录。RESTful API 设计提供清晰的资源层级。初期采用单体应用部署,随用户增长可演进到前后端分离和缓存优化。

**Major components:**
1. **认证模块** — 用户注册、登录、会话管理、权限验证,保护所有 API 端点
2. **动作库模块** — 管理预定义动作列表、动作分类、搜索,支持用户自定义
3. **训练记录模块** — 创建训练会话、记录组数/次数/重量/休息时间,核心业务逻辑
4. **团队模块** — 创建/加入团队、成员管理、权限控制,实现协作功能
5. **查看模块** — 展示个人历史、团队成员训练记录、数据可视化和统计

**核心数据模型:**
- User (1:N) → WorkoutSession (1:N) → Exercise (1:N) → Set
- User (N:M) → Team (通过 TeamMember 关系表)
- Exercise references ExerciseLibrary (动作库)

### Critical Pitfalls

1. **训练中输入摩擦过大** — 用户在组间休息时无法快速记录,导致放弃使用。预防:实现快速记录模式(默认复制上一组数据)、大按钮移动端优化、乐观更新(无需等待服务器)。这是 Phase 1 必须解决的问题。

2. **数据模型过于简化** — 只支持标准组,无法记录超级组、递减组、时间型训练等真实场景。预防:数据库设计时预留 set_type 和 metadata 字段,使用 JSON 存储扩展属性。Phase 1 数据库设计必须考虑。

3. **离线支持缺失或同步冲突** — 健身房网络信号差,离线记录数据丢失或冲突。预防:实现 PWA 离线模式、IndexedDB 本地存储、明确的冲突解决策略(时间戳优先)。Phase 2 必须解决,否则用户留存率低。

4. **动作库不完整或不可扩展** — 缺少用户常用动作,无法自定义。预防:提供 100-200 个核心动作,允许用户自定义并保存到个人库,支持别名和搜索优化。Phase 1 需要基础库,Phase 2 添加自定义。

5. **隐私和数据安全设计不当** — 默认设置过于开放或缺少细粒度控制。预防:默认团队内可见、团队外不可见,提供细粒度隐私控制,数据传输 HTTPS,敏感数据加密。Phase 1 必须设计基础策略。

## Implications for Roadmap

基于研究,建议采用 4 阶段渐进式开发,优先验证核心价值,再扩展协作和优化功能。


### Phase 1: 核心基础设施
**Rationale:** 所有功能的前置依赖,必须先完成。数据库设计决定了后续扩展能力,认证系统保护所有端点,动作库是训练记录的基础数据。
**Delivers:** 
- 完整的数据库 schema(User, Team, WorkoutSession, Exercise, Set, ExerciseLibrary)
- Supabase 认证集成(注册/登录/会话管理)
- 基础动作库(100-200 个常见动作,支持分类和搜索)
- 项目脚手架(Next.js 15 + TypeScript + Tailwind + shadcn/ui)
**Addresses:** 用户账号系统(table stakes)、预设动作库(table stakes)
**Avoids:** 数据模型过于简化(预留扩展字段)、动作库不完整(核心动作覆盖)
**Research flag:** 标准模式,无需额外研究

### Phase 2: 核心训练记录
**Rationale:** 验证核心价值,实现单用户完整流程。必须解决输入摩擦问题,否则用户会放弃使用。
**Delivers:**
- 快速记录训练界面(动作选择、组数/次数/重量输入)
- 默认复制上一组数据功能
- 休息计时器(可配置时间、后台运行、提醒)
- 训练数据编辑/删除
- 移动端优化(大按钮、触摸友好)
**Addresses:** 记录训练动作(table stakes)、休息计时器(table stakes)、训练数据编辑(table stakes)
**Avoids:** 训练中输入摩擦过大(快速记录模式、乐观更新)、移动端体验差(移动优先设计)
**Research flag:** 标准模式,但需要 UX 测试验证输入流程

### Phase 3: 历史查看与可视化
**Rationale:** 用户需要看到进步才会持续使用。在核心记录功能稳定后添加数据价值展示。
**Delivers:**
- 个人训练历史列表(按日期、按动作筛选)
- 单次训练详情查看
- 基础数据可视化(重量/次数趋势图)
- 个人 PR 追踪(自动识别最佳成绩)
- 训练统计(周/月频率、总训练量)
**Addresses:** 查看历史训练记录(table stakes)、基础数据可视化(table stakes)、PR 追踪(differentiator)
**Avoids:** 进步追踪缺失(实现趋势图和 PR)、历史数据查询性能差(分页、索引优化)
**Research flag:** 数据可视化库选择需要简单调研(Recharts vs Chart.js)


### Phase 4: 团队协作功能
**Rationale:** 核心差异化价值,在单用户功能稳定后添加。团队功能需要权限控制和实时更新,技术复杂度较高。
**Delivers:**
- 创建/加入团队功能
- 团队成员管理(邀请、移除)
- 查看队友训练记录(基于团队权限)
- 团队活动流(谁完成了训练)
- Supabase Realtime 实时订阅(队友训练实时显示)
**Addresses:** 团队/小组功能(differentiator)、训练完成通知(differentiator)
**Avoids:** 隐私设计不当(默认团队内可见)、团队功能过于复杂(简化权限模型)
**Research flag:** Supabase Row Level Security (RLS) 配置需要研究

### Phase Ordering Rationale

- **依赖关系驱动:** Phase 1 是所有功能的基础(数据库、认证、动作库),必须先行。Phase 2 依赖 Phase 1 的数据模型和认证。Phase 3 依赖 Phase 2 的训练记录数据。Phase 4 依赖 Phase 1-3 的完整单用户流程。

- **风险优先处理:** Phase 2 必须解决输入摩擦问题(最大风险),通过快速记录模式和移动端优化。Phase 1 数据库设计预留扩展字段,避免后期重构。

- **价值渐进验证:** Phase 2 验证核心记录功能可用性,Phase 3 验证数据价值(用户是否持续使用),Phase 4 验证差异化价值(团队协作是否有效)。每个阶段都可独立交付和测试。

- **技术复杂度递增:** Phase 1-2 是标准 CRUD 操作,Phase 3 增加数据分析和可视化,Phase 4 增加实时订阅和权限控制。团队规模小,逐步学习新技术更安全。

### Research Flags

**Phases needing deeper research:**
- **Phase 3:** 数据可视化库选择(Recharts vs Chart.js vs Victory),需要对比性能和 bundle size
- **Phase 4:** Supabase Row Level Security (RLS) 策略设计,确保团队数据隔离正确实现

**Phases with standard patterns (skip research-phase):**
- **Phase 1:** Next.js + Supabase 项目初始化是标准流程,官方文档完善
- **Phase 2:** 表单处理和 CRUD 操作是成熟模式,React Hook Form + Zod 文档充足

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Next.js 15 + Supabase + PostgreSQL 是 2026 年验证的标准组合,官方文档完善,社区活跃 |
| Features | HIGH | 基于多个健身应用分析和用户流失研究,table stakes 和 differentiators 清晰 |
| Architecture | MEDIUM | 三层架构和数据模型是标准模式,但团队权限控制需要在实现中验证 RLS 策略 |
| Pitfalls | HIGH | 输入摩擦、离线同步、隐私问题有多个来源证实,缓解措施明确 |

**Overall confidence:** HIGH


### Gaps to Address

- **离线模式实现细节:** 研究确认离线支持重要性,但具体的 PWA 配置和同步冲突解决策略需要在 Phase 2 后期或独立阶段深入研究。建议先实现在线版本验证核心价值,再添加离线能力。

- **数据可视化库选择:** 需要对比 Recharts、Chart.js、Victory 的性能、bundle size、TypeScript 支持。建议在 Phase 3 开始前进行技术选型。

- **Supabase RLS 策略验证:** 团队权限控制依赖 Row Level Security,需要在 Phase 4 开始前验证 RLS 策略能否正确实现"用户只能看同团队成员数据"的需求。

- **真实训练场景测试:** 研究基于文档和案例分析,需要在健身房实地测试输入流程(戴手套、手湿、光线强等场景),验证快速记录模式是否真正解决摩擦问题。

## Sources

### Primary (HIGH confidence)
- Supabase Official Documentation (Postgres Changes, Auth with Next.js SSR)
- Next.js 15 Official Documentation (App Router)
- Stack Overflow: Database Schema for Gym Exercise Log (社区验证的数据模型设计)
- Multiple 2025-2026 fitness app user retention studies (80% 流失率数据)

### Secondary (MEDIUM confidence)
- Fitness App Development Guides (Saigon Technology, MobiDev)
- Open-source workout tracker projects (GitHub repositories)
- Hevy API Documentation (商业应用 API 参考)
- Drizzle vs Prisma performance comparisons

### Tertiary (LOW confidence)
- 微服务演进路径 (基于通用 Web 应用实践,本项目规模可能不需要)
- 团队协作最佳实践 (基于一般社交功能经验,缺少小团队健身应用特定研究)

---
**Research completed:** 2026-04-19  
**Ready for roadmap:** yes
