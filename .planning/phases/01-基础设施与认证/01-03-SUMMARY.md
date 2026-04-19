---
phase: 01-基础设施与认证
plan: 03
subsystem: auth
tags: [validation, server-actions, zod, supabase-auth]
dependency_graph:
  requires:
    - 01-02 (Supabase 客户端工具)
  provides:
    - 认证表单验证 schema (loginSchema, registerSchema)
    - 认证 Server Actions (register, login, logout)
  affects:
    - 后续认证 UI 组件将使用这些 Server Actions
tech_stack:
  added:
    - Zod 验证 schema
    - Next.js Server Actions
  patterns:
    - 服务器端表单验证
    - 混合错误处理策略(登录通用/注册具体)
key_files:
  created:
    - lib/validations/auth.ts
    - lib/actions/auth.ts
  modified: []
decisions:
  - 登录时使用通用错误消息防止账号探测
  - 注册时使用具体错误消息提升用户体验
  - 注册成功后自动登录并跳转到主页
  - 密码要求: 8+ 字符 + 字母和数字
metrics:
  duration: 1m 50s
  tasks_completed: 3
  files_created: 2
  commits: 3
  completed_at: 2026-04-19
---

# Phase 1 Plan 03: 认证表单验证和 Server Actions Summary

**一句话总结:** 使用 Zod 实现密码强度验证(8+ 字符 + 字母数字),创建注册/登录/登出 Server Actions,实现混合错误处理策略。

## 执行概览

成功创建认证表单验证 schema 和 Server Actions,实现 CONTEXT.md 中定义的认证流程和错误处理策略。

所有任务按计划完成,无偏差。

## 任务完成情况

| 任务 | 名称 | 状态 | 提交 | 关键文件 |
|------|------|------|------|----------|
| 1 | 创建认证表单验证 schema | ✅ | e774b1c | lib/validations/auth.ts |
| 2 | 创建注册和登录 Server Actions | ✅ | a7f4c0c | lib/actions/auth.ts |
| 3 | 创建登出 Server Action | ✅ | bd30eff | lib/actions/auth.ts |

## 实现细节

### 表单验证 Schema (lib/validations/auth.ts)

**loginSchema:**
- 邮箱验证: RFC 5322 基本格式
- 密码验证: 仅检查非空(避免泄露密码要求)

**registerSchema:**
- 邮箱验证: RFC 5322 基本格式
- 密码强度验证 (per CONTEXT.md D-11):
  - 最小 8 位字符
  - 必须包含字母 (a-zA-Z)
  - 必须包含数字 (0-9)
- 密码确认: 检查两次输入一致性
- 错误消息: 使用中文,符合用户语言

**导出类型:**
- `LoginInput` - 登录表单类型
- `RegisterInput` - 注册表单类型

### Server Actions (lib/actions/auth.ts)

**register(formData: FormData):**
- 使用 `registerSchema.safeParse()` 验证输入
- 调用 `supabase.auth.signUp()` 创建账号
- 错误处理 (per CONTEXT.md D-04):
  - 具体错误消息: "该邮箱已被使用"
  - 提升用户体验,明确注册问题
- 成功后自动登录并跳转到主页 (per CONTEXT.md D-08)
- 使用 `revalidatePath()` 清除缓存

**login(formData: FormData):**
- 使用 `loginSchema.safeParse()` 验证输入
- 调用 `supabase.auth.signInWithPassword()` 登录
- 错误处理 (per CONTEXT.md D-04):
  - 通用错误消息: "邮箱或密码错误"
  - 防止账号探测攻击
- 成功后跳转到主页
- TODO: 后续实现重定向到原始页面 (callbackUrl)

**logout():**
- 调用 `supabase.auth.signOut()` 清除会话
- 清除服务器端会话 cookie
- 跳转到 /login 页面
- 使用 `revalidatePath()` 清除所有页面缓存

## 偏差记录

无偏差 - 计划按原定方案执行。

## 威胁模型合规性

所有威胁缓解措施已实现:

| 威胁 ID | 类别 | 缓解措施 | 状态 |
|---------|------|----------|------|
| T-03-01 | Spoofing | 登录使用通用错误消息 | ✅ 已实现 |
| T-03-02 | Tampering | Zod 服务器端验证 + 密码强度要求 | ✅ 已实现 |
| T-03-03 | Information Disclosure | 注册使用具体错误(有意设计) | ✅ 已实现 |
| T-03-04 | Denial of Service | Supabase 内置速率限制 | ✅ 已转移 |
| T-03-05 | Elevation of Privilege | 强制密码强度要求 | ✅ 已实现 |

## 已知存根

无存根 - 所有功能完整实现。

## 验证结果

所有验证通过:

```bash
# Schema 导出验证
✓ loginSchema 已导出
✓ registerSchema 已导出
✓ 密码要求: min(8), regex(/[a-zA-Z]/), regex(/[0-9]/)

# Server Actions 验证
✓ 'use server' 指令存在
✓ register() 函数已导出
✓ login() 函数已导出
✓ logout() 函数已导出
✓ signUp API 调用存在
✓ signInWithPassword API 调用存在
✓ signOut API 调用存在
```

## 下游影响

**为后续计划提供:**
- `lib/validations/auth.ts` - 供前端表单组件使用
- `lib/actions/auth.ts` - 供登录/注册页面调用
- TypeScript 类型 (`LoginInput`, `RegisterInput`) - 类型安全保障

**后续计划需要:**
- Plan 01-04: 创建登录/注册 UI 组件,调用这些 Server Actions
- Plan 01-05: 实现路由保护,使用 middleware 检查会话状态

## 技术债务

- **TODO**: 登录成功后重定向到原始页面 (callbackUrl)
  - 当前先跳转到主页
  - 后续在路由保护中实现 (Plan 01-05)

## Self-Check: PASSED

**文件存在性检查:**
```bash
✓ lib/validations/auth.ts 存在
✓ lib/actions/auth.ts 存在
```

**提交存在性检查:**
```bash
✓ e774b1c 存在 (Task 1)
✓ a7f4c0c 存在 (Task 2)
✓ bd30eff 存在 (Task 3)
```

所有声明的文件和提交均已验证存在。

