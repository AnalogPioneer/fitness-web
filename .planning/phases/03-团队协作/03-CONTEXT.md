# Phase 3: 团队协作 - Context

**Gathered:** 2026-04-20
**Status:** Ready for planning
**Source:** Interactive discussion

<domain>
## Phase Boundary

团队成员可以互相查看训练记录实现互相监督。

**核心能力:**
- 用户可以创建训练小组
- 用户可以通过邀请码加入训练小组
- 用户可以查看小组成员列表
- 小组成员可以查看彼此的训练记录
- 小组成员可以看到彼此的训练历史

**技术基础:**
- Supabase Auth (用户认证已完成)
- PostgreSQL + RLS (数据库权限控制)
- Next.js App Router (路由结构)
- Server Actions (数据操作模式)
- 现有 workouts 页面和组件

</domain>

<decisions>
## Implementation Decisions

### 小组模型

**用户与小组的关系**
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
- 未来可扩展添加小组名称功能

### 权限与可见性

**成员权限**
- 暂无权限分层: 所有成员平等
- 数据库预留 role 字段支持未来扩展 (如 owner, member)
- Phase 3 专注于基础协作功能

**训练记录可见性**
- 默认可见: 所有训练对小组成员可见
- 无隐私设置,符合互相监督的核心价值
- 成员筛选器: 在 /workouts 页面顶部切换查看不同成员

### 小组管理

**退出小组**
- Phase 3 暂不实现退出功能
- 专注于创建和加入流程
- 延期到后续阶段

**成员列表**
- 显示小组所有成员
- 显示成员加入时间
- 简单列表展示,无复杂交互

### Claude's Discretion

以下实施细节由规划和执行阶段决定:

- 邀请码生成算法的具体实现
- 成员筛选器的 UI 交互细节
- 小组页面的具体布局和样式
- RLS 策略的具体 SQL 实现
- Server Actions 的错误处理细节

</decisions>

<canonical_refs>
## Canonical References

**下游代理必须在规划或实施前阅读这些文档。**

### 项目文档
- `.planning/REQUIREMENTS.md` — 需求 TEAM-01 到 TEAM-05 的详细定义
- `.planning/ROADMAP.md` — Phase 3 的目标和成功标准

### 前置阶段参考
- `.planning/phases/01-基础设施与认证/01-CONTEXT.md` — 认证系统和会话管理
- `.planning/phases/02-核心训练功能/02-01-PLAN.md` — 数据库 schema 和 RLS 策略模式

### 技术基础
- `lib/supabase/server.ts` — Supabase 服务端客户端创建模式
- `lib/actions/workouts.ts` — Server Actions 实现模式
- `supabase/migrations/20260420000000_create_workouts.sql` — 现有数据库 schema 和 RLS 策略

</canonical_refs>

<code_context>
## Code Context

### 现有数据库架构

**Workouts 表结构** (`supabase/migrations/20260420000000_create_workouts.sql`):
- `workouts` 表: 包含 `user_id` 字段关联用户
- 现有 RLS 策略: `auth.uid() = user_id` (仅查看自己的数据)
- 需要扩展: 支持小组成员查看彼此的训练记录

**索引优化**:
- `idx_workouts_user_date`: 按用户和日期查询优化
- 需要新增: 按小组查询的索引

### Server Actions 模式

**现有模式** (`lib/actions/workouts.ts`):
```typescript
export async function getWorkouts(filters?) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  
  // RLS 自动过滤当前用户的数据
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .order('date', { ascending: false })
  
  return { data }
}
```

**需要扩展**:
- 支持按小组成员筛选 (userId 参数)
- 支持查询小组成员列表
- 支持创建/加入小组的 Server Actions

### Workouts 页面结构

**现有页面** (`app/(dashboard)/workouts/page.tsx`):
- 显示当前用户的训练列表
- 使用 `getWorkouts()` Server Action
- 使用 `WorkoutCard` 组件展示单条记录

**需要扩展**:
- 添加成员筛选器 (下拉菜单或标签页)
- 显示训练记录所属用户信息
- 支持切换查看不同成员的训练

### Supabase 客户端模式

**服务端客户端** (`lib/supabase/server.ts`):
- 使用 `@supabase/ssr` 的 cookie-based session
- 自动处理会话刷新
- 所有 Server Actions 使用此客户端

**认证模式**:
- `supabase.auth.getUser()` 获取当前用户
- RLS 策略使用 `auth.uid()` 进行权限控制

</code_context>

<specifics>
## Specific Ideas

### 数据库 Schema 设计

**teams 表**:
```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**team_members 表** (多对多关系):
```sql
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member', -- 预留字段,Phase 3 不使用
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(team_id, user_id)
);
```

**索引**:
- `idx_team_members_user`: 快速查询用户所属小组
- `idx_team_members_team`: 快速查询小组成员列表
- `idx_teams_invite_code`: 邀请码唯一索引

### RLS 策略扩展

**Workouts 表新策略**:
```sql
-- 用户可以查看自己的训练 + 小组成员的训练
CREATE POLICY "Users can view team workouts"
  ON workouts FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM team_members tm1
      JOIN team_members tm2 ON tm1.team_id = tm2.team_id
      WHERE tm1.user_id = auth.uid()
      AND tm2.user_id = workouts.user_id
    )
  );
```

### 邀请码生成

**生成逻辑**:
- 6位字母数字混合: `[A-Z0-9]{6}`
- 使用 `crypto.randomBytes()` 生成随机字符
- 检查唯一性,冲突时重新生成
- 示例: `ABC123`, `XY7Z9K`

**重置邀请码**:
- 提供"重置邀请码"按钮
- 生成新的邀请码并更新数据库
- 旧邀请码立即失效

### 成员筛选器 UI

**实现方式**:
- 在 `/workouts` 页面顶部添加下拉菜单
- 选项: "所有成员" + 每个成员的名字
- 使用 URL 参数 `?userId=xxx` 传递筛选条件
- Server Actions 根据 userId 参数过滤数据

**示例代码**:
```typescript
// app/(dashboard)/workouts/page.tsx
export default async function WorkoutsPage({
  searchParams,
}: WorkoutsPageProps) {
  const result = await getWorkouts({
    userId: searchParams.userId, // 新增参数
  })
  // ...
}
```

### 自动创建小组

**注册时触发**:
- 在用户注册成功后,自动创建个人小组
- 使用 Supabase Database Trigger 或 Server Action
- 自动将用户添加到 team_members 表

**Trigger 示例**:
```sql
CREATE FUNCTION auto_create_team()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO teams (id) VALUES (gen_random_uuid())
  RETURNING id INTO NEW.team_id;
  
  INSERT INTO team_members (team_id, user_id)
  VALUES (NEW.team_id, NEW.id);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Server Actions 新增

**创建小组** (实际上是重置邀请码,因为注册时已自动创建):
```typescript
export async function resetInviteCode() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  
  const inviteCode = generateInviteCode()
  
  // 更新用户所属小组的邀请码
  const { error } = await supabase
    .from('teams')
    .update({ invite_code: inviteCode })
    .eq('id', userTeamId)
  
  return { success: true, inviteCode }
}
```

**加入小组**:
```typescript
export async function joinTeam(inviteCode: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  
  // 1. 查找邀请码对应的小组
  const { data: team } = await supabase
    .from('teams')
    .select('id')
    .eq('invite_code', inviteCode)
    .single()
  
  if (!team) return { error: '邀请码无效' }
  
  // 2. 删除用户当前小组成员关系
  await supabase
    .from('team_members')
    .delete()
    .eq('user_id', user.id)
  
  // 3. 添加到新小组
  await supabase
    .from('team_members')
    .insert({ team_id: team.id, user_id: user.id })
  
  return { success: true }
}
```

**获取小组成员**:
```typescript
export async function getTeamMembers() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  
  // RLS 自动过滤用户所属小组
  const { data } = await supabase
    .from('team_members')
    .select('user_id, joined_at, auth.users(email)')
    .order('joined_at', { ascending: true })
  
  return { data }
}
```

</specifics>

<deferred>
## Deferred Ideas

以下功能明确延期到后续阶段:

- **小组名称** — Phase 3 只有邀请码,最简化实现
- **退出小组功能** — Phase 3 专注于创建和加入流程
- **权限分层** (owner/admin/member) — 数据库预留 role 字段,UI 暂不实现
- **多小组支持** — 数据库支持,UI 简化为单小组
- **成员移除功能** — 需要权限系统支持
- **小组设置页面** — 延期到小组管理阶段
- **训练隐私设置** — 与核心价值(互相监督)冲突,暂不考虑
- **小组活动流** (谁完成了训练) — 延期到 v2 (ADVN-05)
- **小组统计数据** — 延期到数据可视化阶段

</deferred>

---

*Phase: 03-团队协作*
*Context gathered: 2026-04-20 via interactive discussion*
