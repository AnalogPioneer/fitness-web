# Roadmap: 健身训练追踪系统

**Created:** 2026-04-19
**Granularity:** coarse
**Total Phases:** 3

## Phases

- [x] **Phase 1: 基础设施与认证** - 用户账号系统和项目基础
- [x] **Phase 2: 核心训练功能** - 训练记录和历史查看
- [ ] **Phase 3: 团队协作** - 小组功能和成员互相查看

## Phase Details

### Phase 1: 基础设施与认证
**Goal**: 用户可以安全地创建账号并访问系统
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04
**Success Criteria** (what must be TRUE):
  1. 用户可以使用邮箱和密码注册新账号
  2. 用户可以使用邮箱和密码登录系统
  3. 用户登录状态在浏览器刷新后保持
  4. 用户可以从任何页面安全退出登录
**Plans**: 5 plans
**UI hint**: yes

Plans:
- [x] 01-01-PLAN.md — 初始化 Next.js 15 项目和 Supabase 基础设施
- [x] 01-02-PLAN.md — 创建 Supabase 客户端工具和 Middleware 会话管理
- [x] 01-03-PLAN.md — 创建认证表单验证和 Server Actions
- [x] 01-04-PLAN.md — 创建登录和注册页面 UI
- [x] 01-05-PLAN.md — 实现路由保护和用户导航

### Phase 2: 核心训练功能
**Goal**: 用户可以快速记录训练并查看历史数据
**Depends on**: Phase 1
**Requirements**: WORK-01, WORK-02, WORK-03, WORK-05, WORK-06, HIST-01, HIST-02
**Success Criteria** (what must be TRUE):
  1. 用户可以创建新的训练记录并添加动作(包括动作名称、组数、次数、重量、休息时间)
  2. 用户可以在训练中使用休息计时器
  3. 用户可以删除已记录的训练数据
  4. 用户可以查看自己的历史训练记录列表
  5. 用户可以查看单次训练的详细信息
**Plans**: 6 plans
**UI hint**: yes
**Deferred to v2**: WORK-04 (编辑训练), HIST-03 (日期筛选)

Plans:
- [x] 02-01-PLAN.md — 创建数据库 schema 和 RLS 策略
- [x] 02-02-PLAN.md — 创建训练数据验证 schema 和类型定义
- [x] 02-03-PLAN.md — 创建训练 CRUD Server Actions
- [x] 02-04-PLAN.md — 创建训练记录表单(动态动作和组数)
- [x] 02-05-PLAN.md — 创建休息计时器组件
- [x] 02-06-PLAN.md — 创建训练历史列表和详情页面

### Phase 3: 团队协作
**Goal**: 团队成员可以互相查看训练记录实现互相监督
**Depends on**: Phase 2
**Requirements**: TEAM-01, TEAM-02, TEAM-03, TEAM-04, TEAM-05
**Success Criteria** (what must be TRUE):
  1. 用户可以创建训练小组并生成邀请码
  2. 用户可以通过邀请码加入训练小组
  3. 用户可以查看小组成员列表
  4. 小组成员可以查看彼此的训练记录和历史
**Plans**: 4 plans
**UI hint**: yes

Plans:
- [x] 03-01-PLAN.md — 创建 teams 和 team_members 表,配置 RLS 策略和自动创建小组触发器
- [x] 03-02-PLAN.md — 创建团队管理 Server Actions (查询小组、重置邀请码、加入小组、查询成员)
- [x] 03-03-PLAN.md — 扩展 workouts RLS 策略和 Server Actions 支持小组可见性
- [ ] 03-04-PLAN.md — 创建团队管理 UI 和成员筛选器

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. 基础设施与认证 | 5/5 | Complete | 2026-04-20 |
| 2. 核心训练功能 | 6/6 | Complete | 2026-04-20 |
| 3. 团队协作 | 3/4 | In Progress | - |

---
*Last updated: 2026-04-20 after Phase 3 planning*
