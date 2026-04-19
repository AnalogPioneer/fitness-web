# Phase 1: 基础设施与认证 - Context

**Gathered:** 2026-04-19
**Status:** Ready for planning
**Source:** Interactive discussion

<domain>
## Phase Boundary

用户可以安全地创建账号并访问系统。

**核心能力:**
- 用户注册 (邮箱 + 密码)
- 用户登录 (邮箱 + 密码)
- 会话持久化 (浏览器刷新后保持登录)
- 安全退出登录

**技术基础:**
- Supabase Auth + @supabase/ssr
- Next.js 15 App Router
- React Hook Form + Zod 验证
- shadcn/ui 组件库

</domain>

<decisions>
## Implementation Decisions

### 会话管理

**会话过期时间**
- 使用 Supabase Auth 默认设置: 1小时访问令牌 + 7天刷新令牌
- Middleware 自动刷新会话，防止令牌过期
- 平衡安全性和便利性

**"记住我"功能**
- 实现"记住我"选项
- 勾选后延长会话时间至 30 天
- 未勾选使用默认 7 天过期策略

**多设备登录**
- 允许用户在多个设备同时登录
- 无设备数量限制
- 适应用户在健身房(手机)和家中(电脑)的使用场景

### 错误处理与用户反馈

**错误消息策略**
- 混合策略: 登录时使用通用消息("邮箱或密码错误")，注册时使用具体消息("该邮箱已被使用")
- 平衡安全性(防止账号探测)和用户体验(明确注册问题)

**表单验证时机**
- 实时验证: 用户输入时立即显示验证错误
- 即时反馈，帮助用户快速纠正输入错误
- 使用 React Hook Form + Zod 实现

**网络错误处理**
- 检测网络状态，离线时提前告知用户"当前离线，请检查网络连接"
- 避免用户在离线状态下尝试提交表单
- 提供明确的错误原因

### 注册流程

**邮箱验证**
- 可选邮箱验证: 用户可以先使用系统，稍后验证邮箱
- 降低注册门槛，提升首次使用体验
- 在用户设置中提供验证入口

**注册后行为**
- 自动登录并跳转到主页(训练记录页面)
- 最流畅的用户体验，立即开始使用
- 无需手动登录步骤

### 路由保护

**页面访问策略**
- 部分公开: 首页/介绍页面公开访问
- 训练记录、团队功能等核心功能需要登录
- 允许潜在用户了解产品，降低注册门槛

**重定向行为**
- 未登录用户访问受保护页面时，重定向到登录页
- 登录成功后自动返回用户原本想访问的页面
- 保持用户意图，减少导航摩擦

### 密码要求

**密码强度**
- 中等要求: 最小 8 位 + 必须包含字母和数字
- 平衡安全性和用户注册便利性
- 使用 Zod schema 验证密码格式

**密码重置**
- Phase 1 不实现密码重置功能
- 延期到后续阶段(如需要)

### Claude's Discretion

以下实施细节由规划和执行阶段决定:

- 具体的 UI 组件实现细节(已有 UI-SPEC.md 指导)
- Supabase 项目配置和环境变量设置
- 中间件的具体实现逻辑
- 表单组件的具体布局和样式细节
- 错误消息的具体文案(遵循上述策略即可)

</decisions>

<canonical_refs>
## Canonical References

**下游代理必须在规划或实施前阅读这些文档。**

### 技术规范
- `.planning/phases/01-基础设施与认证/01-RESEARCH.md` — Supabase Auth + Next.js 15 技术研究，架构模式，标准库版本
- `.planning/phases/01-基础设施与认证/01-UI-SPEC.md` — UI 设计合约，shadcn/ui 配置，组件规范，视觉规范

### 项目文档
- `.planning/REQUIREMENTS.md` — 需求 AUTH-01 到 AUTH-04 的详细定义
- `.planning/ROADMAP.md` — Phase 1 的目标和成功标准

</canonical_refs>

<specifics>
## Specific Ideas

**会话管理实现**
- 使用 @supabase/ssr 的 cookie-based session 存储
- Middleware 在每次请求时调用 `supabase.auth.getUser()` 刷新会话
- "记住我"功能通过调整 Supabase Auth 的 `session.expires_at` 实现

**表单验证**
- React Hook Form 的 `mode: "onChange"` 实现实时验证
- Zod schema 定义验证规则(邮箱格式、密码强度)
- 错误消息通过 `errors` 对象实时显示在表单下方

**网络状态检测**
- 使用浏览器 `navigator.onLine` API 检测网络状态
- 在表单提交前检查网络连接
- 离线时禁用提交按钮并显示提示

**路由保护**
- Next.js Middleware 拦截请求，检查会话状态
- 受保护路由列表: `/dashboard`, `/workouts`, `/teams` 等
- 公开路由: `/`, `/login`, `/register`
- 使用 `redirect()` 实现重定向，保留原始 URL 作为 `callbackUrl` 参数

</specifics>

<deferred>
## Deferred Ideas

以下功能明确延期到后续阶段:

- **密码重置功能** — 需要邮件发送基础设施，Phase 1 不实现
- **社交登录** (Google, GitHub 等) — v1 专注于邮箱密码登录
- **双因素认证 (2FA)** — 小团队应用暂不需要
- **账号删除功能** — 延期到用户管理阶段
- **登录历史记录** — 非核心功能，后续考虑

</deferred>

---

*Phase: 01-基础设施与认证*
*Context gathered: 2026-04-19 via interactive discussion*
