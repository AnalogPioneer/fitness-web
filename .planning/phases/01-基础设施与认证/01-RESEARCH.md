# Phase 1: 基础设施与认证 - Research

**Researched:** 2026-04-19
**Domain:** Authentication & Authorization with Supabase Auth + Next.js 15 App Router
**Confidence:** HIGH

## Summary

Phase 1 establishes the authentication foundation for the fitness tracking app using Supabase Auth integrated with Next.js 15 App Router. Research confirms that Supabase Auth + @supabase/ssr is the current standard (2026) for implementing authentication in Next.js applications, replacing the deprecated auth-helpers package. The architecture uses three distinct Supabase client types: server clients for Server Components and Server Actions, browser clients for Client Components, and middleware clients for session refresh.

The core implementation pattern involves: (1) Environment configuration with Supabase project credentials, (2) Utility functions to create type-specific clients with proper cookie handling, (3) Middleware for automatic session refresh on every request, (4) Server Actions for auth operations (sign up, sign in, sign out), (5) Protected routes via middleware redirects. Form handling uses React Hook Form + Zod for client-side validation combined with server-side validation in Server Actions.

**Primary recommendation:** Use @supabase/ssr v0.10.2+ with separate client creation utilities for each context (server/client/middleware). Implement middleware-based session refresh to prevent token expiration issues. Use Server Actions for all auth mutations to maintain server-side security. Avoid using getSession() in Server Components (security risk) — always use getUser() which validates the JWT.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| User registration | API / Backend | Frontend Server (SSR) | Supabase Auth API handles account creation; Next.js Server Actions handle form submission and session cookie setting |
| User login | API / Backend | Frontend Server (SSR) | Supabase Auth API validates credentials; Next.js Server Actions manage session cookies via @supabase/ssr |
| Session persistence | Frontend Server (SSR) | Browser / Client | Middleware refreshes session on every request; server validates session before rendering protected pages |
| Logout | Frontend Server (SSR) | Browser / Client | Server Action clears session cookie and invalidates token; client triggers the action via form submission |
| Route protection | Frontend Server (SSR) | — | Middleware intercepts requests before page rendering, redirects unauthenticated users to /login |

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| AUTH-01 | 用户可以使用邮箱和密码注册账号 | Supabase Auth signUp() method with email/password provider; Server Action pattern for form handling; Zod schema for email validation |
| AUTH-02 | 用户可以使用邮箱和密码登录系统 | Supabase Auth signInWithPassword() method; Server Action with cookie-based session storage; React Hook Form for client-side UX |
| AUTH-03 | 用户会话在浏览器刷新后保持登录状态 | Middleware-based session refresh using supabase.auth.getUser(); Cookie storage persists across page loads; Token auto-refresh before expiration |
| AUTH-04 | 用户可以安全退出登录 | Supabase Auth signOut() method; Server Action clears auth cookies; Redirect to login page after logout |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @supabase/supabase-js | 2.103.3 | Supabase client SDK | Official JavaScript client for Supabase services; handles auth, database, storage APIs [VERIFIED: npm registry] |
| @supabase/ssr | 0.10.2 | SSR-compatible auth | Official package for Next.js SSR; replaces deprecated auth-helpers; provides cookie-based session management [VERIFIED: npm registry] |
