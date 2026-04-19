---
phase: 01-基础设施与认证
plan: 05
subsystem: auth
tags: [middleware, route-protection, user-nav, logout, session]
dependency_graph:
  requires:
    - 01-04-SUMMARY.md
  provides:
    - middleware.ts (route protection)
    - components/user-nav.tsx (user navigation)
  affects:
    - app/layout.tsx (header with user nav)
    - app/page.tsx (protected home page)
tech_stack:
  added:
    - shadcn/ui dropdown-menu
    - shadcn/ui avatar
  patterns:
    - Next.js middleware for route protection
    - Server Component auth checks
    - Client Component for interactive UI
key_files:
  created:
    - components/user-nav.tsx
  modified:
    - middleware.ts
    - lib/actions/auth.ts
    - app/(auth)/login/page.tsx
    - app/layout.tsx
    - app/page.tsx
decisions:
  - "使用 middleware.ts 实现全局路由保护,避免每个页面重复认证逻辑"
  - "callbackUrl 验证 startsWith('/') 防止开放重定向攻击"
  - "已登录用户访问 /login 或 /register 自动重定向到主页,避免混淆"
  - "用户导航放在 layout.tsx 中,所有页面共享"
  - "头像显示邮箱首字母,无需额外的用户资料表"
metrics:
  duration: "已验证通过"
  completed: "2026-04-20"
  tasks_completed: 5
  commits: 5
---

# Phase 1 Plan 05: 路由保护和用户导航 Summary

**一句话总结:** 实现 Next.js middleware 路由保护、callbackUrl 重定向、用户导航组件和退出登录功能,完成 Phase 1 认证系统。

## What Was Built

完整的认证系统最后环节,包括:

1. **路由保护 (middleware.ts)**
   - 未登录用户访问受保护页面 → 重定向到 /login?callbackUrl=原始路径
   - 已登录用户访问 /login 或 /register → 重定向到主页
   - 公开路由: /, /login, /register
   - 使用 getUser() 验证 JWT,不信任客户端状态

2. **callbackUrl 重定向流程**
   - middleware 捕获原始 URL,添加到登录页 URL 参数
   - 登录页面读取 callbackUrl 并传递给 Server Action
   - login Server Action 验证 callbackUrl 安全性(必须以 '/' 开头)
   - 登录成功后返回原始页面,而非总是跳转到主页

3. **用户导航组件 (components/user-nav.tsx)**
   - 用户头像显示邮箱首字母
   - 下拉菜单显示邮箱和退出登录按钮
   - 退出登录时显示加载状态
   - 使用 shadcn/ui DropdownMenu + Avatar 组件

4. **主页和布局更新**
   - app/layout.tsx: 顶部导航栏(仅登录用户可见)
   - app/page.tsx: 欢迎消息和 Phase 2 预告

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | 实现路由保护逻辑 | 1c7aa2d | middleware.ts |
| 2 | 更新登录 Server Action 支持 callbackUrl | 4252493 | lib/actions/auth.ts |
| 3 | 更新登录页面传递 callbackUrl | 2479105 | app/(auth)/login/page.tsx |
| 4 | 创建用户导航组件 | 833c4af | components/user-nav.tsx |
| 5 | 更新主页显示用户导航 | e0c91d2 | app/layout.tsx, app/page.tsx |

## Deviations from Plan

None - plan executed exactly as written. All tasks completed successfully with human verification approval.

## Known Stubs

None - all functionality is fully implemented and wired.

## Verification Results

**Human verification completed and approved:**
- ✓ 路由保护正常工作(未登录访问主页重定向到登录页)
- ✓ callbackUrl 重定向正确(登录后返回原始页面)
- ✓ 用户导航显示正常(头像 + 下拉菜单)
- ✓ 退出登录功能正常
- ✓ 会话持久化正常(刷新页面后保持登录)
- ✓ 已登录用户访问认证页面自动重定向到主页
- ✓ 错误消息符合 CONTEXT.md 策略

**Phase 1 成功标准全部达成:**
1. ✓ 用户可以使用邮箱和密码注册新账号
2. ✓ 用户可以使用邮箱和密码登录系统
3. ✓ 用户登录状态在浏览器刷新后保持(7天有效期)
4. ✓ 用户可以从任何页面安全退出登录

## Technical Implementation

**Route Protection Pattern:**
```typescript
// middleware.ts
const publicRoutes = ['/', '/login', '/register']
const isPublicRoute = publicRoutes.includes(request.nextUrl.pathname)

if (!user && !isPublicRoute) {
  const redirectUrl = new URL('/login', request.url)
  redirectUrl.searchParams.set('callbackUrl', request.nextUrl.pathname)
  return NextResponse.redirect(redirectUrl)
}
```

**callbackUrl Security:**
- 验证 `callbackUrl.startsWith('/')` 防止开放重定向攻击
- 只接受相对路径,拒绝绝对 URL
- 如果 callbackUrl 无效或缺失,默认跳转到主页

**User Navigation Pattern:**
- Server Component (layout.tsx) 读取用户信息
- 传递给 Client Component (UserNav) 处理交互
- 退出登录调用 Server Action,自动重定向到登录页

## Security Considerations

**Threat Mitigations Implemented:**
- T-05-01 (Spoofing): Middleware 使用 getUser() 验证 JWT
- T-05-02 (Tampering): callbackUrl 验证防止开放重定向

**Accepted Risks:**
- T-05-03: 公开路由列表硬编码在 middleware(符合设计意图)
- T-05-04: 退出登录失败不影响安全性(用户可刷新重试)

## Phase 1 Completion

**Phase 1 认证系统现已完整:**
- ✓ 项目初始化(Next.js + TypeScript + Tailwind + shadcn/ui)
- ✓ Supabase 客户端配置(服务器端 + 中间件)
- ✓ 认证 Server Actions(注册 + 登录 + 退出登录)
- ✓ 认证 UI 组件(登录页 + 注册页,React Hook Form + Zod)
- ✓ 路由保护和用户导航(middleware + UserNav 组件)

**Requirements Delivered:**
- AUTH-01: 用户注册 ✓
- AUTH-02: 用户登录 ✓
- AUTH-03: 会话管理 ✓
- AUTH-04: 用户退出登录 ✓

**Next Steps:**
Phase 2 将实现训练记录和历史查看功能,这是系统的核心价值。

## Self-Check: PASSED

**Files verified:**
- ✓ middleware.ts exists (2205 bytes)
- ✓ components/user-nav.tsx exists (2110 bytes)
- ✓ app/layout.tsx exists (1163 bytes)
- ✓ app/page.tsx exists (571 bytes)
- ✓ lib/actions/auth.ts exists (3526 bytes)
- ✓ app/(auth)/login/page.tsx exists (4240 bytes)

**Commits verified:**
- ✓ 1c7aa2d: feat(01-05): implement route protection logic
- ✓ 4252493: feat(01-05): add callbackUrl support to login action
- ✓ 2479105: feat(01-05): pass callbackUrl from login page to action
- ✓ 833c4af: feat(01-05): create user navigation component
- ✓ e0c91d2: feat(01-05): update layout and home page with user navigation

All files and commits verified successfully.
