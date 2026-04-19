# Feature Landscape

**Domain:** 健身训练追踪系统 (Fitness Workout Tracking Web Application)
**Researched:** 2026-04-19

## Table Stakes

Features users expect. Missing = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| 记录训练动作（动作名称、组数、次数、重量） | 核心功能，所有健身追踪应用的基础 | Low | 基本CRUD操作，数据结构简单 |
| 查看历史训练记录 | 用户需要追踪进步，查看过往数据 | Low | 列表展示+筛选功能 |
| 预设动作库 | 用户期望快速选择常见动作，不想每次手动输入 | Medium | 需要维护动作数据库（100-300个常见动作） |
| 用户账号系统（注册/登录） | 多设备访问和数据持久化的前提 | Medium | 需要认证系统、密码管理、会话管理 |
| 休息计时器 | 力量训练标配功能，用户期望在组间休息时使用 | Low | 前端计时器，可选通知提醒 |
| 训练数据编辑/删除 | 用户会输错数据，需要修正能力 | Low | 标准编辑功能 |
| 基础数据可视化（进度图表） | 用户期望看到重量/次数随时间的变化趋势 | Medium | 简单折线图即可满足需求 |

## Differentiators

Features that set product apart. Not expected, but valued.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| 团队/小组功能（查看队友训练） | 项目核心差异化价值：互相监督和激励 | Medium | 需要权限管理、小组成员管理 |
| 训练完成通知（队友可见） | 增强团队互动感，实时了解队友训练状态 | Low | 简单的活动流/时间线功能 |
| 个人PR（Personal Record）追踪 | 自动识别并高亮显示个人最佳成绩 | Medium | 需要计算逻辑（最大重量、最多次数等） |
| 训练模板/快速开始 | 用户可保存常用训练计划，下次快速开始 | Medium | 模板系统，复制上次训练数据 |
| 动作替代建议 | 当某个动作无法完成时，推荐类似动作 | High | 需要动作分类和相似度算法 |
| 训练笔记功能 | 记录当天状态、感受、调整原因 | Low | 简单文本字段 |
| 离线模式 | 健身房信号差，离线记录后同步 | High | 需要本地存储+同步冲突处理 |
| 渐进超负荷提醒 | 基于历史数据，建议下次训练的重量/次数 | Medium | 简单算法（上次+2.5kg或+1次） |
| 训练统计仪表板 | 周/月训练频率、总训练量、活跃度 | Medium | 数据聚合和可视化 |
| 动作搜索和筛选 | 按肌肉群、器械类型筛选动作 | Low | 动作库需要标签系统 |

## Anti-Features

Features to explicitly NOT build.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| 社交功能（评论、点赞、分享） | 增加复杂度，偏离核心价值（记录+团队查看） | 专注于简单的活动流展示 |
| 排行榜和竞争机制 | 可能产生负面竞争，不符合互相支持的团队文化 | 展示个人进步，而非相互比较 |
| 训练计划制定/AI教练 | 功能过重，v1专注于记录而非指导 | 提供模板功能即可 |
| 营养追踪/卡路里计算 | 超出健身训练追踪范围，增加维护成本 | 专注于训练数据 |
| 视频教学/动作演示 | 内容制作成本高，维护困难 | 提供动作名称和简单描述即可 |
| 可穿戴设备集成 | 技术复杂度高，小团队用户不一定有设备 | 手动输入数据 |
| 复杂的数据分析（疲劳指数、恢复建议） | 算法复杂，需要大量数据支撑，准确性难保证 | 提供基础统计图表 |
| 付费订阅/高级功能 | v1验证需求阶段，不应设置付费门槛 | 全功能免费 |

## Feature Dependencies

```
用户账号系统 → 训练记录功能
用户账号系统 → 团队/小组功能
训练记录功能 → 历史记录查看
训练记录功能 → 数据可视化
训练记录功能 → PR追踪
预设动作库 → 动作搜索和筛选
团队/小组功能 → 训练完成通知
历史记录查看 → 训练模板/快速开始
历史记录查看 → 渐进超负荷提醒
```

## MVP Recommendation

Prioritize:
1. **用户账号系统** - 所有功能的基础
2. **记录训练动作（完整数据：动作、组数、次数、重量、休息时间）** - 核心价值
3. **预设动作库** - 提升录入效率，table stakes
4. **查看历史训练记录** - 用户需要看到自己的进步
5. **团队/小组功能（创建/加入小组，查看队友训练）** - 核心差异化价值
6. **休息计时器** - table stakes，实现简单
7. **训练完成通知（活动流）** - 增强团队互动，复杂度低

Defer:
- **数据可视化** - v2添加，先验证核心记录功能
- **PR追踪** - v2添加，需要足够历史数据才有意义
- **训练模板** - v2添加，用户需要先积累训练习惯
- **渐进超负荷提醒** - v2添加，需要算法和历史数据
- **离线模式** - v2添加，技术复杂度高
- **动作替代建议** - v2+，复杂度高且非必需

## Sources

- [Best Free Apps for Tracking Workouts in 2026](https://setgraph.app/ai-blog/best-free-apps-for-tracking-workouts)
- [Best Fitness Apps of 2026 Tested and Reviewed](https://business.virtuagym.com/blog/best-fitness-apps/)
- [Best Workout Trackers For Strength Training](https://www.jefit.com/wp/guide/best-workout-trackers-for-strength-training-in-2026-top-picks-reviews-and-expert-guide/)
- [StrengthLog Workout Tracker Features](https://www.strengthlog.com/)
- [Hevy Workout App Review](https://www.hotelgyms.com/blog/hevy-workout-app-review-the-up-and-comer-taking-the-fitness-world-by-storm)
- [Why Fitness Apps Fail Users](https://www.consagous.co/blog/from-download-to-delete-the-real-reasons-fitness-apps-fail-users)
- [Key Factors for Switching Fitness Apps](https://www.hotelgyms.com/blog/switching-fitness-apps-key-factors)
- [How to Build a Fitness App in 2026](https://mobidev.biz/blog/fitness-application-development-guide-best-practices-and-case-studies)
