# Requirements: 健身训练追踪系统

**Defined:** 2026-04-19
**Core Value:** 用户能够快速、准确地记录每次训练的详细数据,并随时查看自己和队友的训练历史。

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### 认证 (Authentication)

- [x] **AUTH-01**: 用户可以使用邮箱和密码注册账号
- [x] **AUTH-02**: 用户可以使用邮箱和密码登录系统
- [x] **AUTH-03**: 用户会话在浏览器刷新后保持登录状态
- [x] **AUTH-04**: 用户可以安全退出登录

### 训练记录 (Workout Recording)

- [x] **WORK-01**: 用户可以创建新的训练记录
- [x] **WORK-02**: 用户可以为训练添加动作(包括动作名称、组数、次数、重量、休息时间)
- [x] **WORK-03**: 用户可以在训练中使用休息计时器
- [ ] **WORK-04**: 用户可以编辑已记录的训练数据
- [x] **WORK-05**: 用户可以删除训练记录
- [x] **WORK-06**: 用户可以保存完整的训练记录

### 历史记录 (History)

- [x] **HIST-01**: 用户可以查看自己的历史训练记录列表
- [x] **HIST-02**: 用户可以查看单次训练的详细信息
- [ ] **HIST-03**: 用户可以按日期筛选历史记录

### 团队协作 (Team Collaboration)

- [x] **TEAM-01**: 用户可以创建训练小组
- [x] **TEAM-02**: 用户可以通过邀请码加入训练小组
- [x] **TEAM-03**: 用户可以查看小组成员列表
- [ ] **TEAM-04**: 用户可以查看小组成员的训练记录
- [ ] **TEAM-05**: 小组成员可以看到彼此的训练历史

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### 动作库 (Exercise Library)

- **EXER-01**: 系统提供预设的常见健身动作库(100-300个动作)
- **EXER-02**: 用户可以搜索和筛选动作
- **EXER-03**: 用户可以添加自定义动作

### 数据可视化 (Data Visualization)

- **VISU-01**: 用户可以查看重量进步趋势图表
- **VISU-02**: 用户可以查看训练频率统计
- **VISU-03**: 用户可以查看训练量统计仪表板

### 进阶功能 (Advanced Features)

- **ADVN-01**: 系统自动识别并显示个人最佳成绩(PR)
- **ADVN-02**: 用户可以保存训练模板
- **ADVN-03**: 用户可以添加训练笔记
- **ADVN-04**: 用户可以在离线状态下记录训练
- **ADVN-05**: 小组内显示训练完成通知(活动流)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| 社交功能(评论、点赞、分享) | 增加复杂度,偏离核心价值(记录+团队查看) |
| 排行榜和竞争机制 | 可能产生负面竞争,不符合互相支持的团队文化 |
| 训练计划制定/AI教练 | 功能过重,v1专注于记录而非指导 |
| 营养追踪/卡路里计算 | 超出健身训练追踪范围 |
| 视频教学/动作演示 | 内容制作成本高,维护困难 |
| 可穿戴设备集成 | 技术复杂度高,小团队用户不一定有设备 |
| 移动端原生 App | 先做网页版验证需求 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Complete |
| AUTH-02 | Phase 1 | Complete |
| AUTH-03 | Phase 1 | Complete |
| AUTH-04 | Phase 1 | Complete |
| WORK-01 | Phase 2 | Complete |
| WORK-02 | Phase 2 | Complete |
| WORK-03 | Phase 2 | Complete |
| WORK-04 | Phase 2 | Pending |
| WORK-05 | Phase 2 | Complete |
| WORK-06 | Phase 2 | Complete |
| HIST-01 | Phase 2 | Complete |
| HIST-02 | Phase 2 | Complete |
| HIST-03 | Phase 2 | Pending |
| TEAM-01 | Phase 3 | Complete |
| TEAM-02 | Phase 3 | Complete |
| TEAM-03 | Phase 3 | Complete |
| TEAM-04 | Phase 3 | Pending |
| TEAM-05 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 18 total
- Mapped to phases: 18
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-19*
*Last updated: 2026-04-20 after Phase 2 Plan 01 completion*
