---
phase: 1
slug: 基础设施与认证
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-19
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest 29.x (Next.js built-in) |
| **Config file** | jest.config.js (Wave 0 installs) |
| **Quick run command** | `npm test -- --bail` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --bail`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | — | T-01-01, T-01-03 | 环境变量不泄露,依赖版本固定 | integration | `npm list next @supabase/supabase-js @supabase/ssr react-hook-form zod` | ✅ | ⬜ pending |
| 01-01-02 | 01 | 1 | — | — | shadcn/ui 组件正确安装 | integration | `ls components/ui/button.tsx components/ui/input.tsx components/ui/form.tsx` | ✅ | ⬜ pending |
| 01-01-03 | 01 | 1 | — | T-01-01 | 环境变量模板存在且不包含真实凭证 | integration | `grep -q "NEXT_PUBLIC_SUPABASE_URL" .env.example && test -f .env.local` | ✅ | ⬜ pending |
| 01-02-01 | 02 | 2 | AUTH-03 | — | 浏览器端客户端正确创建 | unit | `grep -q "createBrowserClient" lib/supabase/client.ts` | ✅ | ⬜ pending |
| 01-02-02 | 02 | 2 | AUTH-03 | — | 服务器端客户端正确创建 | unit | `grep -q "createServerClient" lib/supabase/server.ts` | ✅ | ⬜ pending |
| 01-02-03 | 02 | 2 | AUTH-03 | — | Middleware 会话刷新正确实现 | unit | `grep -q "updateSession" lib/supabase/middleware.ts` | ✅ | ⬜ pending |
| 01-03-01 | 03 | 3 | AUTH-01, AUTH-02, AUTH-04 | — | 表单验证 schema 正确导出 | unit | `grep -q "export const loginSchema" lib/validations/auth.ts && grep -q "export const registerSchema" lib/validations/auth.ts` | ✅ | ⬜ pending |
| 01-03-02 | 03 | 3 | AUTH-01, AUTH-02 | T-03-01, T-03-02 | Server Actions 正确实现且安全验证 | unit | `grep -q "export async function login" lib/actions/auth.ts && grep -q "export async function register" lib/actions/auth.ts` | ✅ | ⬜ pending |
| 01-03-03 | 03 | 3 | AUTH-04 | — | 退出登录 Server Action 正确实现 | unit | `grep -q "export async function logout" lib/actions/auth.ts` | ✅ | ⬜ pending |
| 01-04-01 | 04 | 4 | AUTH-01, AUTH-02 | — | 认证页面布局正确创建 | integration | `grep -q "AuthLayout" app/\(auth\)/layout.tsx && grep -q "max-w-md" app/\(auth\)/layout.tsx` | ✅ | ⬜ pending |
| 01-04-02 | 04 | 4 | AUTH-01, AUTH-02 | T-04-01, T-04-03 | 登录页面正确实现且防篡改 | integration | `grep -q "'use client'" app/\(auth\)/login/page.tsx && grep -q "useForm" app/\(auth\)/login/page.tsx && grep -q "login(formData)" app/\(auth\)/login/page.tsx` | ✅ | ⬜ pending |
| 01-04-03 | 04 | 4 | AUTH-01, AUTH-02 | T-04-01, T-04-03 | 注册页面正确实现且防篡改 | integration | `grep -q "'use client'" app/\(auth\)/register/page.tsx && grep -q "confirmPassword" app/\(auth\)/register/page.tsx && grep -q "register(formData)" app/\(auth\)/register/page.tsx` | ✅ | ⬜ pending |
| 01-05-01 | 05 | 5 | AUTH-03 | T-05-01 | Middleware 路由保护正确实现 | integration | `grep -q "matcher" middleware.ts && grep -q "redirect" middleware.ts` | ❌ W0 | ⬜ pending |
| 01-05-02 | 05 | 5 | AUTH-03, AUTH-04 | — | 主页受保护且显示用户信息 | integration | `grep -q "getUser" app/page.tsx` | ❌ W0 | ⬜ pending |
| 01-05-03 | 05 | 5 | AUTH-04 | — | 用户导航组件正确实现 | integration | `grep -q "logout" components/user-nav.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `jest.config.js` — Jest 配置文件
- [ ] `__tests__/auth.test.ts` — 认证功能单元测试 stubs for AUTH-01, AUTH-02, AUTH-04
- [ ] `__tests__/integration/auth-flow.test.ts` — 认证流程集成测试 stubs for AUTH-03

*Wave 0 creates test infrastructure before implementation begins.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 登录表单实时验证 | AUTH-01 | 需要人工观察 UI 交互 | 访问 /login,输入无效邮箱,确认实时显示错误提示 |
| 注册表单密码匹配验证 | AUTH-02 | 需要人工观察 UI 交互 | 访问 /register,输入不匹配的密码,确认显示"两次输入的密码不一致" |
| 会话持久化 | AUTH-03 | 需要人工刷新浏览器 | 登录后刷新页面,确认仍保持登录状态 |
| 退出登录重定向 | AUTH-04 | 需要人工点击退出按钮 | 点击用户导航中的"退出登录",确认重定向到 /login |
| 响应式布局 | — | 需要人工调整窗口大小 | 调整浏览器窗口到移动端尺寸,确认布局正常 |
| 深色模式 | — | 需要人工切换系统主题 | 切换系统深色模式,确认颜色适配正确 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
