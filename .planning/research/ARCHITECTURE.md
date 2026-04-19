# 架构模式

**领域:** 健身训练追踪系统
**研究日期:** 2026-04-19
**置信度:** MEDIUM

## 推荐架构

健身训练追踪系统采用典型的三层架构，核心是围绕"训练会话-动作-组数"的层级数据模型。

```
┌─────────────────────────────────────────────────────────┐
│                    前端层 (Frontend)                      │
│  - 用户界面组件                                           │
│  - 状态管理                                               │
│  - 客户端路由                                             │
└────────────────────┬────────────────────────────────────┘
                     │ HTTP/REST API
┌────────────────────┴────────────────────────────────────┐
│                   API 层 (Backend API)                   │
│  - 认证/授权中间件                                        │
│  - 业务逻辑控制器                                         │
│  - 数据验证                                               │
└────────────────────┬────────────────────────────────────┘
                     │ ORM/Query
┌────────────────────┴────────────────────────────────────┐
│                  数据层 (Database)                       │
│  - 用户数据                                               │
│  - 训练记录                                               │
│  - 动作库                                                 │
│  - 团队关系                                               │
└─────────────────────────────────────────────────────────┘
```

### 组件边界

| 组件 | 职责 | 通信对象 |
|------|------|---------|
| **认证模块** | 用户注册、登录、会话管理、权限验证 | API 层所有端点 |
| **动作库模块** | 管理预定义动作列表、动作分类、搜索 | 训练记录模块 |
| **训练记录模块** | 创建训练会话、记录组数/次数/重量/休息时间 | 动作库、团队模块 |
| **团队模块** | 创建/加入团队、成员管理、权限控制 | 训练记录模块 |
| **查看模块** | 展示个人历史、团队成员训练记录、数据可视化 | 训练记录、团队模块 |

### 数据流

**训练记录流程:**
```
用户 → 前端 → API (认证) → 训练记录模块 → 数据库
                ↓
          动作库模块 (获取动作信息)
```

**团队查看流程:**
```
用户 → 前端 → API (认证) → 团队模块 (验证权限) → 训练记录模块 → 数据库
```

**核心数据流特点:**
- 所有请求必须经过认证层
- 团队数据访问需要权限验证
- 训练记录与动作库解耦，动作库可独立更新
- 查看操作为只读，不修改训练数据

## 数据模型

### 核心实体关系

```
User (用户)
  ├─ 1:N → WorkoutSession (训练会话)
  └─ N:M → Team (团队)

WorkoutSession (训练会话)
  ├─ belongsTo → User
  └─ 1:N → Exercise (动作记录)

Exercise (动作记录)
  ├─ belongsTo → WorkoutSession
  ├─ references → ExerciseLibrary (动作库)
  └─ 1:N → Set (组数记录)

Set (组数记录)
  ├─ belongsTo → Exercise
  └─ fields: reps, weight, rest_time

Team (团队)
  └─ N:M → User (成员)

ExerciseLibrary (动作库)
  └─ fields: name, category, description
```

### 实体说明

| 实体 | 关键字段 | 说明 |
|------|---------|------|
| User | id, email, password_hash, name | 用户账号信息 |
| Team | id, name, created_by | 训练团队 |
| TeamMember | team_id, user_id, role | 团队成员关系表 |
| WorkoutSession | id, user_id, date, notes | 单次训练会话 |
| Exercise | id, session_id, exercise_lib_id, order | 会话中的动作 |
| Set | id, exercise_id, set_number, reps, weight, rest_seconds | 每组的详细数据 |
| ExerciseLibrary | id, name, category, muscle_group | 预定义动作库 |


## 遵循的模式

### 模式 1: 层级数据模型
**内容:** 训练数据采用三层结构：会话 → 动作 → 组数
**时机:** 记录训练时自然符合用户思维模型
**优势:**
- 符合真实训练流程（一次训练包含多个动作，每个动作多组）
- 便于查询和统计（按会话、按动作、按时间）
- 扩展性好（未来可在任意层级添加字段）

**示例:**
```javascript
// 创建训练记录
POST /api/workouts
{
  "date": "2026-04-19",
  "exercises": [
    {
      "exercise_id": "bench-press",
      "sets": [
        { "reps": 10, "weight": 60, "rest_seconds": 90 },
        { "reps": 8, "weight": 65, "rest_seconds": 90 }
      ]
    }
  ]
}
```

### 模式 2: 动作库与记录分离
**内容:** ExerciseLibrary 作为参考数据，Exercise 记录引用但不依赖
**时机:** 用户可选择预定义动作或自定义
**优势:**
- 动作库可独立维护和更新
- 用户可添加自定义动作
- 历史记录不受动作库变更影响

**示例:**
```javascript
// Exercise 表结构
{
  "id": "uuid",
  "session_id": "session-uuid",
  "exercise_lib_id": "bench-press", // 可为 null（自定义动作）
  "custom_name": null, // 自定义动作名称
  "order": 1
}
```

### 模式 3: 基于团队的权限控制
**内容:** 通过 TeamMember 关系表控制数据访问
**时机:** 查看他人训练记录时验证团队成员关系
**优势:**
- 清晰的权限边界（只能看同团队成员）
- 支持多团队（用户可加入多个团队）
- 便于扩展角色权限（admin, member）

**示例:**
```javascript
// 权限验证逻辑
function canViewWorkout(viewer_id, workout_user_id) {
  if (viewer_id === workout_user_id) return true;
  
  // 检查是否在同一团队
  return db.query(`
    SELECT 1 FROM team_members tm1
    JOIN team_members tm2 ON tm1.team_id = tm2.team_id
    WHERE tm1.user_id = ? AND tm2.user_id = ?
  `, [viewer_id, workout_user_id]);
}
```


### 模式 4: RESTful API 设计
**内容:** 资源导向的 API 端点设计
**时机:** 前后端通信的标准接口
**优势:**
- 清晰的资源层级
- 标准 HTTP 方法语义
- 易于理解和维护

**端点示例:**
```
POST   /api/auth/register          # 注册
POST   /api/auth/login             # 登录
GET    /api/exercises              # 获取动作库
POST   /api/workouts               # 创建训练会话
GET    /api/workouts/:id           # 获取训练详情
GET    /api/workouts?user_id=X     # 获取用户训练历史
POST   /api/teams                  # 创建团队
POST   /api/teams/:id/join         # 加入团队
GET    /api/teams/:id/members      # 获取团队成员
GET    /api/teams/:id/workouts     # 获取团队训练记录
```

## 反模式（避免）

### 反模式 1: 扁平化训练数据
**内容:** 将所有训练数据存储在单一表中
**问题:**
- 数据冗余（每组都重复会话信息）
- 查询复杂（需要大量聚合）
- 难以扩展（添加字段影响所有记录）

**正确做法:** 使用层级模型（WorkoutSession → Exercise → Set）

### 反模式 2: 硬编码动作列表
**内容:** 在代码中维护动作列表
**问题:**
- 更新需要重新部署
- 无法支持用户自定义动作
- 多语言支持困难

**正确做法:** 动作库存储在数据库，支持动态管理

### 反模式 3: 全局可见的训练记录
**内容:** 所有用户可查看所有训练记录
**问题:**
- 隐私问题
- 不符合"小团队互相监督"的需求
- 数据量大时性能问题

**正确做法:** 基于团队的权限控制

### 反模式 4: 客户端计算统计数据
**内容:** 在前端计算总重量、总次数等统计
**问题:**
- 大量数据传输
- 客户端性能压力
- 统计逻辑重复

**正确做法:** 后端提供聚合 API 或数据库视图


## 可扩展性考虑

### 初期（10 用户以内）

| 关注点 | 方案 | 理由 |
|--------|------|------|
| 数据库 | 单一关系型数据库（PostgreSQL/MySQL） | 数据量小，关系清晰，事务支持 |
| 缓存 | 无需缓存 | 查询量小，数据库直接响应足够快 |
| 部署 | 单服务器部署（前后端同机） | 成本低，维护简单 |
| 文件存储 | 本地文件系统 | 无需额外服务 |

### 中期（100-1000 用户）

| 关注点 | 方案 | 理由 |
|--------|------|------|
| 数据库 | 添加只读副本 | 分离读写，查询历史记录不影响写入 |
| 缓存 | Redis 缓存动作库、团队成员列表 | 减少重复查询，这些数据变更频率低 |
| 部署 | 前后端分离部署 | 独立扩展，前端 CDN 加速 |
| API | 添加分页和过滤 | 控制单次查询数据量 |

### 长期（10000+ 用户）

| 关注点 | 方案 | 理由 |
|--------|------|------|
| 数据库 | 按团队分片或按时间分区 | 单表数据量控制，提升查询性能 |
| 缓存 | 多层缓存（CDN + Redis + 应用层） | 减少数据库压力 |
| 部署 | 负载均衡 + 多实例 | 水平扩展，高可用 |
| 实时功能 | WebSocket 或 SSE | 团队成员训练实时通知 |

## 构建顺序建议

基于组件依赖关系，推荐构建顺序：

### 阶段 1: 核心基础（必须先行）
1. **数据库设计** - 所有功能的基础
2. **认证模块** - 保护所有后续端点
3. **动作库模块** - 训练记录依赖动作数据

**理由:** 这三个是其他功能的前置依赖，必须先完成。

### 阶段 2: 核心功能（MVP）
4. **训练记录模块** - 核心价值所在
5. **查看模块（个人）** - 验证记录功能可用性

**理由:** 先实现单用户完整流程，验证核心价值。

### 阶段 3: 团队功能（差异化）
6. **团队模块** - 创建/加入团队
7. **查看模块（团队）** - 查看队友训练

**理由:** 在核心功能稳定后添加协作特性。

### 阶段 4: 优化增强（可选）
8. **数据统计** - 图表、趋势分析
9. **性能优化** - 缓存、分页
10. **通知功能** - 队友训练提醒

**理由:** 基于用户反馈决定优先级。

### 依赖关系图

```
数据库设计 ─┬─→ 认证模块 ─→ 所有其他模块
            └─→ 动作库模块 ─→ 训练记录模块 ─┬─→ 查看模块（个人）
                                            └─→ 团队模块 ─→ 查看模块（团队）
```


## 技术决策影响

### 前端架构选择

**选项 A: SPA (Single Page Application)**
- 适用技术: React, Vue, Svelte
- 优势: 流畅用户体验，组件复用，状态管理清晰
- 劣势: 首次加载慢，SEO 需额外处理
- 推荐: ✅ 适合本项目（工具型应用，无 SEO 需求）

**选项 B: SSR (Server-Side Rendering)**
- 适用技术: Next.js, Nuxt.js, SvelteKit
- 优势: 首屏快，SEO 友好
- 劣势: 服务器压力大，部署复杂
- 推荐: ❌ 过度设计（小团队内部工具）

### 数据库选择

**选项 A: 关系型数据库 (PostgreSQL/MySQL)**
- 优势: 事务支持，关系清晰，成熟生态
- 劣势: 扩展需要分片
- 推荐: ✅ 训练数据关系明确，适合关系型

**选项 B: NoSQL (MongoDB)**
- 优势: 灵活 schema，水平扩展容易
- 劣势: 缺少事务支持，关系查询复杂
- 推荐: ❌ 本项目关系查询多（团队-用户-训练）

### 认证方案

**选项 A: JWT (JSON Web Token)**
- 优势: 无状态，易于扩展，跨域友好
- 劣势: 无法主动失效，token 体积大
- 推荐: ✅ 适合前后端分离架构

**选项 B: Session-based**
- 优势: 服务端控制，安全性高
- 劣势: 需要 session 存储，扩展复杂
- 推荐: ⚠️ 可用但扩展性差

## 架构演进路径

### V1: 单体应用（推荐起点）
```
┌─────────────────────────────────┐
│   前端 (SPA)                     │
└────────────┬────────────────────┘
             │ REST API
┌────────────┴────────────────────┐
│   后端 (单一服务)                │
│   - API 路由                     │
│   - 业务逻辑                     │
│   - 数据访问                     │
└────────────┬────────────────────┘
             │
┌────────────┴────────────────────┐
│   数据库 (PostgreSQL)            │
└─────────────────────────────────┘
```

**优势:** 简单、快速开发、易于调试
**适用:** 初期验证阶段

### V2: 前后端分离（扩展阶段）
```
┌──────────────┐
│  前端 (CDN)  │
└──────┬───────┘
       │ REST API
┌──────┴───────┐     ┌─────────┐
│  API 服务器  │────→│  Redis  │
└──────┬───────┘     └─────────┘
       │
┌──────┴───────┐
│  数据库主库  │
└──────┬───────┘
       │
┌──────┴───────┐
│  只读副本    │
└──────────────┘
```

**优势:** 独立扩展、缓存优化、读写分离
**适用:** 用户增长后

### V3: 微服务（可选，大规模）
```
┌──────────────┐
│  前端 (CDN)  │
└──────┬───────┘
       │
┌──────┴───────────────────────┐
│  API Gateway                 │
└──┬────┬────┬────┬────────────┘
   │    │    │    │
   ▼    ▼    ▼    ▼
 认证  训练  团队  通知
 服务  服务  服务  服务
```

**优势:** 独立部署、技术栈灵活、故障隔离
**劣势:** 复杂度高、运维成本大
**适用:** 仅在必要时考虑（10000+ 用户）


## 关键架构决策

### 决策 1: 采用三层架构而非微服务
**理由:**
- 团队规模小（10 人以内），单体应用足够
- 开发速度快，调试简单
- 避免过度设计和分布式复杂性
- 未来可平滑演进到微服务

### 决策 2: 层级数据模型（会话-动作-组数）
**理由:**
- 符合用户心智模型
- 查询灵活（可按任意层级统计）
- 扩展性好（未来可添加超级组、循环训练等）

### 决策 3: 动作库与记录分离
**理由:**
- 支持预定义和自定义动作
- 动作库可独立维护
- 历史记录不受动作库变更影响

### 决策 4: 基于团队的权限模型
**理由:**
- 清晰的隐私边界
- 支持多团队场景
- 便于扩展角色权限

### 决策 5: RESTful API 而非 GraphQL
**理由:**
- 需求明确，不需要灵活查询
- 实现简单，生态成熟
- 前端状态管理清晰

## 安全考虑

### 认证与授权
- 所有 API 端点需要认证（除注册/登录）
- 训练记录访问需验证团队关系
- 密码使用 bcrypt 或 argon2 哈希
- JWT token 设置合理过期时间（如 7 天）

### 数据验证
- 后端验证所有输入（重量、次数、休息时间范围）
- 防止 SQL 注入（使用参数化查询或 ORM）
- 限制请求频率（防止滥用）

### 隐私保护
- 训练记录仅团队成员可见
- 用户可选择退出团队
- 删除账号时级联删除相关数据

## 性能优化策略

### 数据库层
- 为常用查询添加索引（user_id, team_id, date）
- 使用数据库连接池
- 定期归档历史数据（如 1 年前）

### API 层
- 动作库数据缓存（变更频率低）
- 分页查询历史记录（默认 20 条）
- 使用 HTTP 缓存头（ETag, Last-Modified）

### 前端层
- 懒加载历史记录（虚拟滚动）
- 本地缓存动作库
- 防抖输入搜索

## 监控与可观测性

### 关键指标
- API 响应时间（P50, P95, P99）
- 数据库查询时间
- 错误率（按端点）
- 活跃用户数、训练记录数

### 日志策略
- 结构化日志（JSON 格式）
- 记录关键操作（登录、创建训练、加入团队）
- 错误堆栈跟踪
- 不记录敏感信息（密码、token）

### 告警规则
- API 错误率 > 5%
- 响应时间 P95 > 1s
- 数据库连接池耗尽
- 磁盘空间 < 20%


## 测试策略

### 单元测试
- 业务逻辑函数（权限验证、数据计算）
- 数据验证函数
- 工具函数

### 集成测试
- API 端点测试（使用测试数据库）
- 认证流程测试
- 权限控制测试

### E2E 测试
- 关键用户流程（注册-登录-记录训练-查看历史）
- 团队协作流程（创建团队-邀请成员-查看队友记录）

## 部署架构

### 开发环境
```
本地开发服务器
├── 前端: localhost:5173 (Vite dev server)
├── 后端: localhost:3000 (Node.js/Python)
└── 数据库: localhost:5432 (PostgreSQL)
```

### 生产环境（推荐）
```
域名: fitness.example.com
├── 前端: Vercel/Netlify (静态托管 + CDN)
├── 后端: Railway/Render/Fly.io (容器部署)
└── 数据库: Supabase/Neon/Railway (托管 PostgreSQL)
```

**优势:**
- 低成本（初期可免费）
- 自动 HTTPS
- 自动部署（Git push）
- 无需运维

## 源引用

**架构模式研究:**
- [Fitness App Development Guide](https://saigontechnology.com/blog/fitness-app-development/) - 健身应用开发综合指南
- [Build Fitness Tracker with Django](https://www.freecodecamp.org/news/build-and-deploy-a-fitness-tracker-using-python-django-and-pythonanywhere/) - Django 健身追踪器实现
- [Workout Tracker Project](https://roadmap.sh/projects/fitness-workout-tracker) - 训练追踪项目架构

**数据模型设计:**
- [Database Schema for Gym Exercise Log](https://stackoverflow.com/questions/54220956/database-schema-for-a-gym-exercise-log-app) - 健身日志数据库设计讨论 (HIGH confidence)
- [Fitness Tracking Database Schema](https://www.back4app.com/tutorials/how-to-build-a-database-schema-for-a-fitness-tracking-application) - 健身追踪数据库架构教程
- [Workout Data Model Design](https://www.dittofi.com/learn/how-to-design-a-data-model-for-a-workout-tracking-app) - 可扩展数据模型设计

**API 设计:**
- [Workout Tracker REST API](https://github.com/ianfrye0818/Workout-Tracker) - 开源训练追踪 API 实现
- [Exercise Tracker API](https://github.com/WahtuAstrawan/exercise-tracker-app) - RESTful 训练追踪 API
- [Hevy API Documentation](https://api.hevyapp.com/docs/) - 商业健身应用 API 参考

**可扩展性:**
- [Fitness App Architecture with Social Features](https://www.weblineindia.com/blog/build-fitness-app-like-strava/) - Strava 类应用架构分析
- [Web Caching at Scale](https://www.carbonatethis.com/articles/2025-09-26-web-caching-at-scale) - 大规模缓存策略
- [API Caching Techniques](https://pieces.medium.com/api-caching-techniques-for-better-performance-6297ec1ac02c) - API 缓存最佳实践

**置信度评估:**
- 数据模型设计: HIGH（多个来源一致，Stack Overflow 社区验证）
- 三层架构: HIGH（行业标准模式）
- RESTful API 设计: HIGH（成熟实践，多个开源项目参考）
- 可扩展性方案: MEDIUM（基于通用 Web 应用实践，非健身领域特定）
- 微服务演进: LOW（本项目规模可能不需要，仅作参考）

---

**研究完成时间:** 2026-04-19
**研究者:** GSD Project Researcher
**下一步:** 此架构文档将用于路线图规划，指导阶段划分和构建顺序
